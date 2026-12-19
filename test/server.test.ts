// The server end to end in plain Node: the guards and the window's key, the MCP tools through the SDK's own
// client with a stand-in for the editor, and two windows side by side.

import { strict as assert } from "node:assert";
import * as net from "node:net";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { readContracts, type InstalledExtension } from "../src/contract";
import { createServer, type GuideServer } from "../src/server";
import { buildServer, type TourStep, type Ui } from "../src/tools";

const deck: InstalledExtension = {
  id: "edgemodders.edgedeck",
  packageJSON: {
    version: "0.34.2",
    contributes: {
      views: { edgedeck: [{ id: "edgedeck.mods", name: "Mods" }] },
      commands: [
        { command: "edgedeck.deploy", title: "Deploy", icon: "$(rocket)" },
        { command: "edgedeck.openPage", title: "%openPage.title%" },
        { command: "edgedeck.undo" },
        { command: "edgedeck.checkConflicts", title: "Show conflicts", icon: "$(warning)" },
      ],
      // As EDGEdeck 0.34.4 has them.
      menus: {
        "view/title": [
          { command: "edgedeck.deploy", when: "view == edgedeck.mods", group: "navigation@2" },
          { command: "edgedeck.checkConflicts", when: "view == edgedeck.mods", group: "1_more@0" },
        ],
      },
    },
  },
};

/** Waits until a server listens. */
async function ready(server: GuideServer) {
  for (let i = 0; i < 50 && !server.state().listening; i++) await new Promise((f) => setTimeout(f, 20));
  assert.ok(server.state().listening);
}

const connect = async (port: number, key: string) => {
  const client = new Client({ name: "test", version: "0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`), { requestInit: { headers: { authorization: `Bearer ${key}` } } }));
  return client;
};

describe("EDGEguide's server", () => {
  let port: number;
  let key: string;
  let base: string;
  let server: GuideServer;
  const ran: string[] = [];
  const shown: string[] = [];
  const tours: TourStep[][] = [];
  const titles: string[] = [];
  const ui: Ui = {
    contracts: () => readContracts([deck]),
    state: async () => ({ editor: { app: "Test", focused: true }, tabs: [] }),
    focusView: async (v) => void shown.push(v),
    openFile: async (f) => void shown.push(f),
    run: async (c) => void ran.push(c),
    startTour: async (steps, title) => void (tours.push(steps), titles.push(title)),
  };

  before(async () => {
    server = createServer({ log: () => {}, build: () => buildServer(ui, "0.0.1-test"), announce: (p, k) => void ((port = p), (key = k)) });
    server.start();
    assert.ok(port! > 0 && key!, "the port and key are known as soon as start() returns");
    base = `http://127.0.0.1:${port}`;
    await ready(server);
  });

  after(() => server.stop());

  it("refuses a request that does not name it, or from another origin", async () => {
    const bad = await fetch(`${base}/mcp`, { method: "POST", headers: { origin: "http://evil.example" } });
    assert.equal(bad.status, 403);
  });

  it("refuses a request without this window's key, and offers no sign-in", async () => {
    for (const headers of [{}, { authorization: "Bearer none" }, { authorization: `Bearer ${key}x` }] as Record<string, string>[]) {
      const r = await fetch(`${base}/mcp`, { method: "POST", headers, body: "{}" });
      assert.equal(r.status, 401);
      assert.equal(r.headers.get("www-authenticate"), null);
    }
    assert.equal(server.state().lastUsed, null, "a refused request is no use");
    assert.equal((await fetch(`${base}/authorize`)).status, 404);
  });

  it("serves the tools", async () => {
    const client = await connect(port, key);
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ["ui_open", "ui_run", "ui_state", "ui_tour"]);
    assert.ok(!tools.find((t) => t.name === "ui_tour")!._meta, "ui_tour does not ask");
    const run = tools.find((t) => t.name === "ui_run")!;
    assert.equal((run._meta as Record<string, unknown>)["anthropic/requiresUserInteraction"], true, "ui_run asks first");
    assert.ok(!tools.find((t) => t.name === "ui_open")!._meta, "ui_open does not ask");

    const state = await client.callTool({ name: "ui_state", arguments: {} });
    const parsed = JSON.parse((state.content as { text: string }[])[0].text);
    assert.equal(parsed.extensions[0].id, "edgemodders.edgedeck");
    assert.deepEqual(parsed.extensions[0].views, ["edgedeck.mods"]);
    assert.ok(parsed.extensions[0].dropped.length > 0, "the default's commands EDGEdeck does not contribute here are listed as dropped");
    const commands = parsed.extensions[0].commands;
    assert.equal(commands["edgedeck.deploy"].button, "Deploy", "the title from package.json");
    assert.equal(commands["edgedeck.openPage"].button, "Opens EDGEdeck's page", "an nls key is not a name: the hint's part before the colon");
    assert.equal(commands["edgedeck.undo"].button, "Undo deploy", "no title: the hint's part before the colon");
    assert.equal(commands["edgedeck.checkConflicts"].where, "the ... menu at the top of the Mods view");
    assert.equal(commands["edgedeck.undo"].where, "the Command Palette (Ctrl+Shift+P)", "in no menu");

    const bad = async (steps: unknown[]) => (await client.callTool({ name: "ui_tour", arguments: { steps } })).isError;
    assert.equal(await bad([]), true, "a tour has a step");
    assert.equal(await bad([{ text: "x", view: "workbench.view.scm" }]), true, "only listed views");
    assert.equal(await bad([{ text: "x", command: "edgedeck.deploy" }]), true, "a tour runs nothing that changes things");
    assert.equal(await bad([{ text: "x", button: "workbench.action.terminal.new" }]), true, "only listed buttons");
    assert.equal(await bad([{ text: "x", view: "edgedeck.mods", command: "edgedeck.checkConflicts" }]), true, "one place per step");
    assert.equal(await bad([{ text: "x", file: "relative.txt" }]), true, "an absolute path");
    assert.equal(await bad([{ text: "x", line: 3 }]), true, "line goes with file");
    assert.equal(tours.length, 0, "no tour started by a bad call");
    const ok = await client.callTool({
      name: "ui_tour",
      arguments: {
        title: " Check for clashes and deploy ",
        steps: [
          { text: " These are your mods. ", view: "edgedeck.mods" },
          { text: "This lists clashes.", command: "edgedeck.checkConflicts" },
          { text: "Press Deploy to put them into the game.", button: "edgedeck.deploy" },
        ],
      },
    });
    assert.ok(!ok.isError);
    assert.match((ok.content as { text: string }[])[0].text, /step 1 of 3/);
    assert.deepEqual(tours, [
      [
        { text: "These are your mods.", view: "edgedeck.mods" },
        { text: "This lists clashes.", command: "edgedeck.checkConflicts" },
        {
          text: "Press Deploy to put them into the game.",
          button: { command: "edgedeck.deploy", title: "Deploy", place: "the rocket button at the top of the Mods view", menu: "view/title", view: "edgedeck.mods" },
        },
      ],
    ]);
    assert.deepEqual(ran, [], "the tour ran nothing on its own");
    await client.callTool({ name: "ui_tour", arguments: { steps: [{ text: "These are the game's own files, from every archive. Open a folder to see inside it.", view: "edgedeck.mods" }] } });
    const question = "So I have a bunch of mods from Nexus and I think two of them fight over the same files, how do I find out and fix it?";
    await client.callTool({ name: "ui_tour", arguments: { title: question, steps: [{ text: "x", view: "edgedeck.mods" }] } });
    assert.deepEqual(
      titles,
      [
        "Check for clashes and deploy",
        "These are the game's own files, from every archive. Open a folder to see inside...",
        "So I have a bunch of mods from Nexus and I think two of them fight over the same...",
      ],
      "no title: the first note; a long one cut at a word",
    );

    await client.callTool({ name: "ui_open", arguments: { view: "edgedeck.mods" } });
    assert.deepEqual(shown, ["edgedeck.mods"]);
    const notListed = await client.callTool({ name: "ui_open", arguments: { view: "workbench.view.scm" } });
    assert.equal(notListed.isError, true);
    const changes = await client.callTool({ name: "ui_open", arguments: { command: "edgedeck.deploy" } });
    assert.equal(changes.isError, true, "a command that changes things goes through ui_run");
    const two = await client.callTool({ name: "ui_open", arguments: { view: "edgedeck.mods", command: "edgedeck.openPage" } });
    assert.equal(two.isError, true);

    await client.callTool({ name: "ui_run", arguments: { command: "edgedeck.deploy" } });
    const foreign = await client.callTool({ name: "ui_run", arguments: { command: "workbench.action.terminal.sendSequence" } });
    assert.equal(foreign.isError, true, "no command outside the contracts");
    assert.deepEqual(ran, ["edgedeck.deploy"]);
    await client.close();

    assert.ok(server.state().lastUsed, "a chat used it");
  });

  it("two windows: each chat reaches its own, and neither key opens the other", async () => {
    const window = (name: string) => {
      const opened: string[] = [];
      const at = { port: 0, key: "" };
      const s = createServer({
        log: () => {},
        build: () => buildServer({ ...ui, focusView: async (v) => void opened.push(v), state: async () => ({ workspaceFolders: [name] }) }, "0.0.1-test"),
        announce: (p, k) => void ((at.port = p), (at.key = k)),
      });
      s.start();
      return { opened, at, s };
    };
    const wave = window("wave");
    const mat = window("mat");
    await Promise.all([ready(wave.s), ready(mat.s)]);
    assert.notEqual(wave.at.port, mat.at.port);
    assert.notEqual(wave.at.key, mat.at.key);

    const chat = await connect(wave.at.port, wave.at.key);
    await chat.callTool({ name: "ui_open", arguments: { view: "edgedeck.mods" } });
    assert.deepEqual([wave.opened, mat.opened], [["edgedeck.mods"], []], "shown in the chat's own window only");
    await assert.rejects(connect(mat.at.port, wave.at.key), "another window's key");

    await mat.s.stop(); // closing one window leaves the other's chats as they are
    const state = await chat.callTool({ name: "ui_state", arguments: {} });
    assert.match((state.content as { text: string }[])[0].text, /wave/);
    await chat.close();
    await wave.s.stop();
  });

  it("a taken port: announces and uses another", async () => {
    const taken = net.createServer();
    await new Promise<void>((f) => taken.listen(0, "127.0.0.1", f));
    const busy = (taken.address() as net.AddressInfo).port;
    const free = await new Promise<number>((f) => {
      const s = net.createServer();
      s.listen(0, "127.0.0.1", () => {
        const p = (s.address() as net.AddressInfo).port;
        s.close(() => f(p));
      });
    });
    const announced: number[] = [];
    const picks = [busy, free];
    const s = createServer({ log: () => {}, build: () => buildServer(ui, "0.0.1-test"), announce: (p) => void announced.push(p), pickPort: () => picks.shift()! });
    s.start();
    await ready(s);
    assert.deepEqual(announced, [busy, free]);
    assert.equal(s.state().port, free);
    await s.stop();
    await new Promise((f) => taken.close(f));
  });
});

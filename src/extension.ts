// EDGEguide: lets Claude Code show a modder the EDGE tools in the editor (design.md). The extension
// runs this window's own MCP server (server.ts) and gives the tools (tools.ts) the editor: views,
// files, commands and what is open.

import * as fs from "node:fs";
import * as path from "node:path";
import * as vscode from "vscode";
import { ConnectCommand, ConnectDetail } from "./connect";
import { findCommand, pressAsks, readContracts } from "./contract";
import { createServer, KeyVariable, PortVariable, type GuideServer, type ServerState } from "./server";
import { buildServer, StillRunning, type TourStep, type Ui } from "./tools";
import { Tour, TourViewId } from "./tour";

/** How long ui_run and ui_open wait for a command before answering that it still runs. */
const CommandWaitMs = 20 * 1000;

let server: GuideServer | undefined;
let tour: Tour | undefined;

/** A command's result, short enough to hand back to the assistant. */
function summarize(value: unknown): unknown {
  if (value === undefined || value === null || typeof value !== "object") return value;
  try {
    const s = JSON.stringify(value);
    return s.length > 500 ? `${s.slice(0, 500)}...` : JSON.parse(s);
  } catch {
    return "(a value that is not JSON)";
  }
}

const ui: Ui = {
  contracts: () => readContracts(vscode.extensions.all),

  async state() {
    const editor = vscode.window.activeTextEditor;
    const where = (uri: vscode.Uri) => (uri.scheme === "file" ? uri.fsPath : uri.toString());
    const tabs = vscode.window.tabGroups.all.flatMap((group) =>
      group.tabs.map((tab) => {
        const input = tab.input as { uri?: vscode.Uri; viewType?: string } | undefined;
        return {
          label: tab.label,
          ...(input?.uri ? { file: where(input.uri) } : {}),
          ...(input?.viewType ? { viewType: input.viewType } : {}),
          group: group.viewColumn,
          active: tab.isActive && group.isActive,
          ...(tab.isDirty ? { unsaved: true } : {}),
        };
      }),
    );
    return {
      editor: { app: vscode.env.appName, version: vscode.version, focused: vscode.window.state.focused },
      workspaceFolders: (vscode.workspace.workspaceFolders ?? []).map((f) => where(f.uri)),
      activeEditor: editor
        ? {
            file: where(editor.document.uri),
            language: editor.document.languageId,
            line: editor.selection.active.line + 1,
            ...(editor.selection.isEmpty ? {} : { selectedLines: [editor.selection.start.line + 1, editor.selection.end.line + 1] }),
            ...(editor.document.isDirty ? { unsaved: true } : {}),
          }
        : null,
      tabs,
      tour: tour?.state() ?? null,
    };
  },

  async focusView(view) {
    await vscode.commands.executeCommand(`${view}.focus`);
  },

  async openFile(file, line) {
    if (!path.isAbsolute(file)) throw new Error(`${file} is not an absolute path.`);
    let stat: fs.Stats;
    try {
      stat = fs.statSync(file);
    } catch {
      throw new Error(`${file} does not exist.`);
    }
    if (!stat.isFile()) throw new Error(`${file} is not a file.`);
    const uri = vscode.Uri.file(file);
    if (line) {
      const at = new vscode.Range(line - 1, 0, line - 1, 0);
      await vscode.window.showTextDocument(uri, { selection: at, preview: false });
    } else {
      await vscode.commands.executeCommand("vscode.open", uri);
    }
  },

  async run(command) {
    const running = Promise.resolve(vscode.commands.executeCommand(command)).then((r) => ({ done: true as const, r }));
    const later = new Promise<{ done: false }>((done) => setTimeout(() => done({ done: false }), CommandWaitMs));
    const first = await Promise.race([running, later]);
    if (!first.done) return `${StillRunning} after ${CommandWaitMs / 1000} s (it may be waiting for the modder)`;
    return summarize(first.r);
  },

  async startTour(steps, title) {
    if (!tour) throw new Error("The tour panel is not ready yet.");
    await tour.start(steps, title);
  },
};

/**
 * The modder pressed a step's button in the panel: the same as choosing it in its menu. It is checked
 * against the contracts again, and one that may change things asks first (pressAsks), so it runs only
 * after the modder's OK. Never called by Claude: only the panel's button calls it.
 */
async function pressButton(button: NonNullable<TourStep["button"]>) {
  const found = findCommand(ui.contracts(), button.command);
  if (!found) throw new Error(`${button.title} is no longer there: its extension may have been updated or removed.`);
  if (pressAsks(found.rule, button.title)) {
    const what = found.rule.hint ?? `${button.title}. This may change files or the game folder.`;
    const pick = await vscode.window.showWarningMessage(`${button.title}?`, { modal: true, detail: what }, "OK");
    if (pick !== "OK") return;
  }
  void Promise.resolve(vscode.commands.executeCommand(button.command)).catch((err) =>
    vscode.window.showErrorMessage(`${button.title}: ${(err as Error).message || String(err)}`),
  );
}

/** Opens a tour step's place. A command here changes nothing (ui_tour checked it); it is not waited for. */
async function showStep(step: TourStep) {
  if (step.view) await ui.focusView(step.view);
  else if (step.file) await ui.openFile(step.file, step.line);
  else if (step.command) void Promise.resolve(vscode.commands.executeCommand(step.command)).catch(() => undefined);
}

export function activate(context: vscode.ExtensionContext) {
  const log = vscode.window.createOutputChannel("EDGEguide");
  context.subscriptions.push(log);
  const say = (line: string) => log.appendLine(`${new Date().toISOString()} ${line}`);
  const version = String(context.extension.packageJSON.version ?? "0.0.0");

  // First of all, with nothing awaited before it: a window's extensions run in one process, and Claude Code
  // starts its chats with a copy of that process's environment, so the port and key must be in it by then
  // (design, "A server in each window"). The window's terminals get them too, for a claude started there.
  // Not persistent: they are new at every start.
  const terminals = context.environmentVariableCollection;
  terminals.persistent = false;
  terminals.description = "EDGEguide: lets a claude started here show things in this window";
  let show: (state: ServerState) => void = () => undefined;
  server = createServer({
    log: say,
    build: () => buildServer(ui, version),
    announce: (port, key) => {
      for (const [name, value] of [[PortVariable, String(port)], [KeyVariable, key]]) {
        process.env[name] = value;
        terminals.replace(name, value);
      }
    },
    changed: (state) => show(state),
  });
  server.start();

  // Past tours are kept for the modder, across windows and restarts (the extension's global state).
  tour = new Tour(showStep, say, context.globalState, pressButton);
  context.subscriptions.push(tour, vscode.window.registerWebviewViewProvider(TourViewId, tour, { webviewOptions: { retainContextWhenHidden: true } }));

  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 0);
  status.command = "edgeguide.status";
  context.subscriptions.push(status);
  show = (state) => {
    status.text = state.listening ? "$(compass) EDGEguide" : "$(compass) EDGEguide (not running)";
    status.tooltip = state.listening ? "EDGEguide: Claude Code chats in this window can show you things here" : "EDGEguide's server is not running in this window. EDGEguide: Show Log says why.";
    status.show();
  };
  show(server.state());

  context.subscriptions.push(
    vscode.commands.registerCommand("edgeguide.status", async () => {
      const state = server?.state();
      const used = state?.lastUsed ? `A chat last used it at ${new Date(state.lastUsed).toLocaleTimeString()}.` : "No chat has used it yet. A chat that was open before this window's EDGEguide started cannot: start a new one.";
      const what = state?.listening ? `This window's own EDGEguide is ready (port ${state.port}). ${used}` : "EDGEguide is not running in this window.";
      const pick = await vscode.window.showInformationMessage(what, "Show Log");
      if (pick === "Show Log") log.show(true);
    }),
    vscode.commands.registerCommand("edgeguide.mcpSetup", async () => {
      const pick = await vscode.window.showInformationMessage("Connect Claude Code to EDGEguide", { modal: true, detail: ConnectDetail }, "Copy the Line");
      if (pick !== "Copy the Line") return;
      await vscode.env.clipboard.writeText(ConnectCommand);
      void vscode.window.showInformationMessage("Copied. Run it once in PowerShell or a Unix shell, then start a new Claude Code chat here.");
    }),
    vscode.commands.registerCommand("edgeguide.showLog", () => log.show(true)),
    { dispose: () => void server?.stop() },
  );
}

export async function deactivate() {
  await server?.stop();
  server = undefined;
  tour = undefined;
}

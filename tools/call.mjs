// Calls one of this window's EDGEguide tools with no Claude, for testing. Run it in a terminal of the editor
// window: the window gives its terminals EDGEGUIDE_PORT and EDGEGUIDE_KEY (the key is never printed).
//   node tools/call.mjs ui_state
//   node tools/call.mjs ui_tour tools/tours/clash.json      arguments from a JSON file
//   node tools/call.mjs ui_state --wrong-key                expects HTTP 401
// ui_run really runs its command, and here nobody is asked first: the asking is Claude Code's.
import { readFileSync } from "node:fs";

const [tool, file] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const { EDGEGUIDE_PORT: port, EDGEGUIDE_KEY: key } = process.env;
if (!tool) throw new Error("Which tool? ui_state, ui_open, ui_tour or ui_run");
if (!port || !key) {
  console.error("No EDGEGUIDE_PORT or EDGEGUIDE_KEY here: open a new terminal in an editor window that has EDGEguide 0.0.7 or later.");
  process.exit(1);
}
const r = await fetch(`http://127.0.0.1:${port}/mcp`, {
  method: "POST",
  headers: {
    authorization: `Bearer ${process.argv.includes("--wrong-key") ? "wrong" : key}`,
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: file ? JSON.parse(readFileSync(file, "utf8")) : {} } }),
});
console.log(`port ${port}: HTTP ${r.status}`);
console.log(r.status === 200 ? (await r.json()).result.content[0].text : await r.text());

// The tour in the editor (design, "Tours"): the EDGEguide panel shows one step's note with Back,
// Next and Close, and each step opens its place. VS Code hides an extension's toast after 10 s, so
// the note lives in a panel that stays. In a file, the note also sits at its line. A step's button has
// a copy in the panel that the modder can press (extension.ts asks first when it changes things).

import * as crypto from "node:crypto";
import * as vscode from "vscode";
import type { TourStep } from "./tools";
import buttons from "../media/buttons.css";

export interface TourState {
  title: string;
  /** The step showing, from 1; 0 before the first. */
  at: number;
  of: number;
  status: "showing" | "done" | "closed";
  text?: string;
}

export const TourViewId = "edgeguide.tour";

/** EDGEkit's command that draws a ring and a note beside a view's button (EDGEkit's design, "Pointing at a button"). */
const PointAt = "edgekit.pointAt";

/** A past tour, kept so the modder can replay it. */
interface PastTour {
  title: string;
  steps: TourStep[];
  /** When it was first shown, as an ISO date. */
  when: string;
}

/** How many past tours the panel keeps, newest first. */
export const KeptTours = 10;
const HistoryKey = "edgeguide.tours";

export class Tour implements vscode.WebviewViewProvider {
  private view: vscode.WebviewView | undefined;
  private steps: TourStep[] = [];
  private title = "";
  private at = 0;
  private status: TourState["status"] | undefined;
  private problem: string | undefined;
  private hasPointAt: Promise<boolean> | undefined;
  private readonly note = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    backgroundColor: new vscode.ThemeColor("editor.rangeHighlightBackground"),
    after: { margin: "0 0 0 2em", color: new vscode.ThemeColor("editorCodeLens.foreground"), fontStyle: "italic" },
  });

  /** show opens a step's place (a view, a file at a line, a command that changes nothing); past tours are kept in store. */
  constructor(
    private readonly show: (step: TourStep) => Promise<void>,
    private readonly say: (line: string) => void,
    private readonly store: vscode.Memento,
    /** Runs the step's button when the modder presses its copy in the panel; asks first when it changes things. */
    private readonly press: (button: NonNullable<TourStep["button"]>) => Promise<void>,
  ) {}

  private async pressed() {
    const button = this.status === "showing" ? this.steps[this.at]?.button : undefined;
    if (!button) return;
    this.problem = undefined;
    try {
      await this.press(button);
    } catch (err) {
      this.problem = (err as Error).message || String(err);
      this.say(`tour step ${this.at + 1}, ${button.command}: ${this.problem}`);
      this.post();
    }
  }

  private history(): PastTour[] {
    const kept = this.store.get<unknown>(HistoryKey);
    return Array.isArray(kept) ? kept.filter((t): t is PastTour => !!t && typeof t.title === "string" && Array.isArray(t.steps) && t.steps.length > 0) : [];
  }

  dispose() {
    this.note.dispose();
  }

  state(): TourState | null {
    if (!this.status) return null;
    const step = this.steps[this.at];
    return {
      title: this.title,
      at: this.status === "showing" ? this.at + 1 : 0,
      of: this.steps.length,
      status: this.status,
      ...(this.status === "showing" && step ? { text: step.text } : {}),
    };
  }

  /** A new tour from Claude: kept at the top of the past tours, then shown. */
  async start(steps: TourStep[], title: string) {
    const past = [{ title, steps, when: new Date().toISOString() }, ...this.history()].slice(0, KeptTours);
    await this.store.update(HistoryKey, past);
    await this.run(steps, title);
  }

  /** A past tour again, from its Replay button: the list keeps its order. */
  private async replay(when: string) {
    const past = this.history().find((t) => t.when === when);
    if (past) await this.run(past.steps, past.title);
  }

  /** A past tour off the list, from its Delete button. Found by when it was shown, so a list another window changed meanwhile cannot lose the wrong one. */
  private async remove(when: string) {
    const past = this.history();
    const left = past.filter((t) => t.when !== when);
    if (left.length === past.length) return;
    await this.store.update(HistoryKey, left);
    this.say(`tour deleted from the list (${left.length} left)`);
    this.post();
  }

  private async run(steps: TourStep[], title: string) {
    this.steps = steps;
    this.title = title;
    this.status = "showing";
    this.say(`tour "${title}": ${steps.length} steps`);
    // Open the panel first, so the step's own place can take the focus after it.
    await vscode.commands.executeCommand(`${TourViewId}.focus`);
    await this.go(0);
  }

  private async go(i: number) {
    if (this.status !== "showing" || i < 0) return;
    if (i >= this.steps.length) return this.end("done");
    this.at = i;
    this.clearNote();
    const step = this.steps[i];
    this.problem = undefined;
    try {
      await this.show(step);
      if (step.file && step.line) this.noteAt(step.file, step.line, step.text);
    } catch (err) {
      this.problem = (err as Error).message || String(err);
      this.say(`tour step ${i + 1}: ${this.problem}`);
    }
    try {
      await this.ring(this.problem ? undefined : step);
    } catch (err) {
      this.say(`tour step ${i + 1}, ring: ${(err as Error).message || String(err)}`);
    }
    this.post();
  }

  private end(status: "done" | "closed") {
    this.status = status;
    this.clearNote();
    void this.ring(undefined).catch(() => undefined);
    this.say(`tour ${status} at step ${this.at + 1} of ${this.steps.length}`);
    this.post();
  }

  private noteAt(file: string, line: number, text: string) {
    const editor = vscode.window.visibleTextEditors.find((e) => e.document.uri.fsPath.toLowerCase() === vscode.Uri.file(file).fsPath.toLowerCase());
    if (!editor) return;
    const at = Math.min(line, editor.document.lineCount) - 1;
    editor.setDecorations(this.note, [{ range: new vscode.Range(at, 0, at, 0), renderOptions: { after: { contentText: `◀ ${text}` } } }]);
  }

  private clearNote() {
    for (const editor of vscode.window.visibleTextEditors) editor.setDecorations(this.note, []);
  }

  /** Whether the editor can draw a ring and a note beside a button: EDGEkit's edgekit.pointAt. VS Code cannot. */
  private pointAt(): Promise<boolean> {
    this.hasPointAt ??= Promise.resolve(vscode.commands.getCommands(true)).then((all) => all.includes(PointAt), () => false);
    return this.hasPointAt;
  }

  /**
   * In EDGEkit, a ring round the step's button at the top of its view, with the step's note beside it; for a
   * step with no such button, or with none (step undefined), the last ring goes. Each call replaces the last.
   */
  private async ring(step: TourStep | undefined) {
    if (!(await this.pointAt())) return;
    const b = step?.button;
    if (!step || !b?.view || b.menu !== "view/title") {
      await vscode.commands.executeCommand(PointAt);
      return;
    }
    // Answers "button", "menu" (the ... button, when it is in that menu) or "view", or nothing when it found no place.
    const found = await vscode.commands.executeCommand<string | undefined>(PointAt, { view: b.view, command: b.command, text: step.text });
    if (!found) this.say(`tour step ${this.at + 1}: no ring, ${b.command} is not showing at the top of ${b.view}`);
  }

  private post() {
    const step = this.steps[this.at];
    void this.view?.webview.postMessage({
      type: "step",
      status: this.status ?? "none",
      title: this.title,
      past: this.history().map((t) => ({ title: t.title, steps: t.steps.length, when: t.when })),
      at: this.at + 1,
      of: this.steps.length,
      text: step?.text ?? "",
      button: step?.button?.title,
      place: step?.button?.place,
      problem: this.problem,
    });
  }

  resolveWebviewView(view: vscode.WebviewView) {
    this.view = view;
    view.webview.options = { enableScripts: true, localResourceRoots: [] };
    view.webview.html = page(view.webview.cspSource);
    view.webview.onDidReceiveMessage((m: { type?: string; when?: unknown }) => {
      if (m.type === "ready") this.post();
      else if (m.type === "press") void this.pressed();
      else if (m.type === "replay" && typeof m.when === "string") void this.replay(m.when);
      else if (m.type === "delete" && typeof m.when === "string") void this.remove(m.when);
      else if (m.type === "next") void this.go(this.at + 1);
      else if (m.type === "back") void this.go(this.at - 1);
      else if (m.type === "close") this.end("closed");
    });
    view.onDidDispose(() => {
      if (this.view === view) this.view = undefined;
    });
  }
}

/** The panel's page. Claude's text goes in with textContent only, never as HTML. */
function page(cspSource: string): string {
  const nonce = crypto.randomBytes(16).toString("base64");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${cspSource} 'nonce-${nonce}'; script-src 'nonce-${nonce}';">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style nonce="${nonce}">
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 10px 14px; margin: 0; }
  #title { font-weight: 600; margin-bottom: 2px; }
  #count { font-size: 0.85em; opacity: 0.75; text-transform: uppercase; letter-spacing: 0.05em; }
  #text { font-size: 1.15em; line-height: 1.45; margin: 6px 0 8px; max-width: 60em; }
  #button { margin: 0 0 10px; }
  #button b { padding: 1px 8px; border-radius: 3px; background: var(--vscode-badge-background); color: var(--vscode-badge-foreground); }
  #problem { color: var(--vscode-errorForeground); margin: 0 0 8px; }
  #pressRow { margin: 0 0 10px; }
  #pressRow small { opacity: 0.7; }
  .row { display: flex; gap: 8px; }
  /* The shapes are ours; how a button answers is media/buttons.css, the same in every EDGE tool, which needs a border. */
  button { font-family: inherit; font-size: 1em; padding: 3px 13px; border: 1px solid transparent; border-radius: 2px; cursor: pointer;
    background-color: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); }
  button.main { background-color: var(--vscode-button-background); color: var(--vscode-button-foreground); }
  [hidden] { display: none !important; }
  #past h3 { font-size: 0.85em; font-weight: normal; opacity: 0.75; text-transform: uppercase; letter-spacing: 0.05em; margin: 12px 0 4px; }
  #past ol { margin: 0; padding-left: 1.6em; }
  #past li { margin: 3px 0; }
  #past li span { margin-right: 10px; }
  #past li small { opacity: 0.7; margin-right: 10px; }
  #past button { padding: 0 9px; font-size: 0.9em; margin-right: 6px; }
${buttons}
</style>
</head>
<body>
<div id="tour" hidden>
  <div id="title"></div>
  <div id="count"></div>
  <p id="text"></p>
  <p id="button" hidden>Look for <b></b><span id="place"></span></p>
  <p id="pressRow" hidden><button id="press" class="main" title="The same as choosing it there. It asks you first when it changes something."></button> <small>or press it here</small></p>
  <p id="problem" hidden></p>
  <div class="row">
    <button id="back">Back</button>
    <button id="next" class="main">Next</button>
    <button id="close">Close</button>
  </div>
</div>
<div id="rest">
  <p id="idle">Ask Claude how to do something in the EDGE tools, and the steps show here.</p>
  <div id="past" hidden>
    <h3>Past tours</h3>
    <ol id="list"></ol>
  </div>
</div>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const $ = (id) => document.getElementById(id);
  // buttons.css's flash on each click, a script's too.
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    b.classList.add("hit");
    setTimeout(() => b.classList.remove("hit"), 100);
  }, true);
  for (const id of ["back", "next", "close", "press"]) $(id).addEventListener("click", () => vscode.postMessage({ type: id }));
  $("list").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-act]");
    if (b) vscode.postMessage({ type: b.dataset.act, when: b.dataset.when });
  });
  function button(label, act, when, tip) {
    const b = document.createElement("button");
    b.textContent = label;
    b.dataset.act = act;
    b.dataset.when = when;
    b.title = tip;
    return b;
  }
  function showPast(past) {
    const list = $("list");
    list.replaceChildren();
    for (const t of past) {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = t.title;
      const n = document.createElement("small");
      n.textContent = t.steps === 1 ? "1 step" : t.steps + " steps";
      li.append(name, n, button("Replay", "replay", t.when, "Show this tour again"), button("Delete", "delete", t.when, "Take this tour off the list"));
      list.append(li);
    }
    $("past").hidden = past.length === 0;
  }
  window.addEventListener("message", (e) => {
    const m = e.data;
    if (!m || m.type !== "step") return;
    const showing = m.status === "showing";
    $("tour").hidden = !showing;
    $("rest").hidden = showing;
    if (m.status === "done") $("idle").textContent = "That's all the steps. Ask Claude if you want to see more.";
    else if (m.status === "closed") $("idle").textContent = "Tour closed. Ask Claude any time to show you something.";
    if (!showing) return showPast(m.past || []);
    $("title").textContent = m.title || "";
    $("title").hidden = !m.title;
    $("count").textContent = "Step " + m.at + " of " + m.of;
    $("text").textContent = m.text;
    $("button").hidden = !m.button;
    $("button").querySelector("b").textContent = m.button || "";
    $("place").textContent = m.place ? ": " + m.place : "";
    $("pressRow").hidden = !m.button;
    $("press").textContent = m.button || "";
    $("problem").hidden = !m.problem;
    $("problem").textContent = m.problem ? "Couldn't open this step's place: " + m.problem : "";
    $("back").disabled = m.at <= 1;
    $("next").textContent = m.at >= m.of ? "Done" : "Next";
  });
  vscode.postMessage({ type: "ready" });
</script>
</body>
</html>`;
}

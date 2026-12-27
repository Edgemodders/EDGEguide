// The contract with the EDGE extensions (design, "The contract with the EDGE extensions"): each one
// declares in its own package.json, under "edgeguide", the views EDGEguide may open and the
// commands it may run. Read from every installed extension's package.json, without starting it.
//
// Until an EDGE extension has its own key (G2), EDGEguide carries a starting one for it
// (Defaults below); the extension's own key replaces it whole. Either way an extension can only
// name views and commands it contributes itself, so another extension cannot put a command of
// VS Code's or anyone else's on the allow-list. No vscode import: the tests run it in plain Node.

export interface CommandRule {
  /** True when the command changes files or the game folder: ui_run asks first (it always does). */
  changes: boolean;
  /** A short note on what it does, for the assistant. */
  hint?: string;
}

export interface Contract {
  views: string[];
  reveal?: string;
  state?: string;
  commands: Record<string, CommandRule>;
}

export interface ExtensionContract extends Contract {
  extension: string;
  version: string;
  source: "own" | "EDGEguide's default";
  /** What was left out and why: a view or command the extension does not contribute. */
  dropped: string[];
  /** Each listed command's button: its name, and where the modder finds it, from the extension's menus. */
  buttons: Record<string, Button>;
}

export interface Button {
  /** The command's title, as the modder sees it. */
  title: string;
  /** Where it is, in words: "the rocket button at the top of the Mods view". */
  place: string;
  /** Where it is, for code: the menu and the view, from the extension's package.json. */
  menu?: string;
  view?: string;
}

interface MenuItem {
  command?: string;
  group?: string;
  when?: string;
}

/** What EDGEguide needs from an installed extension: vscode.Extension's id and packageJSON. */
export interface InstalledExtension {
  id: string;
  packageJSON: {
    version?: string;
    edgeguide?: unknown;
    contributes?: {
      views?: Record<string, { id: string; name?: unknown }[]>;
      commands?: { command: string; title?: unknown; icon?: unknown }[] | { command: string; title?: unknown; icon?: unknown };
      menus?: Record<string, MenuItem[]>;
    };
  };
}

/**
 * Starting contracts for the tools built into EDGEkit, from each extension's package.json: EDGEdeck,
 * REDcode and EDGEwave as of 2026-11-26 (0.34.2, 0.10.17, 0.3.0), the rest as of 2026-12-27 (below).
 * Only commands that work with no argument: a tree item's commands take the item, so they wait for
 * G2's reveal. Running the game counts as a change, so it asks. An extension's own "edgeguide" key
 * replaces its default.
 */
export const Defaults: Record<string, Contract> = {
  "edgemodders.edgedeck": {
    views: ["edgedeck.mods"],
    commands: {
      "edgedeck.openPage": { changes: false, hint: "Opens EDGEdeck's page: the mod list with details" },
      "edgedeck.checkConflicts": { changes: false, hint: "Shows which mods change the same files, and which one wins" },
      "edgedeck.showChanges": { changes: false, hint: "Shows what the next Deploy will change in the game folder" },
      "edgedeck.refresh": { changes: false, hint: "Reads the library again" },
      "edgedeck.deploy": { changes: true, hint: "Deploy: puts the mods that are on into the game folder" },
      "edgedeck.undo": { changes: true, hint: "Undo deploy: takes the last deploy out of the game folder" },
      "edgedeck.runGame": { changes: true, hint: "Starts Cyberpunk 2077" },
    },
  },
  "edgemodders.redcode-cyberpunk": {
    views: ["redcode.project", "redcode.assets", "redcode.library", "redcode.tweakdb", "redcode.lockeys"],
    commands: {
      "redcode.refreshProject": { changes: false, hint: "Reads the open project again" },
      "redcode.refreshAssets": { changes: false, hint: "Reads the game's files again in Game Assets" },
      "redcode.searchGameFiles": { changes: false, hint: "Asks for a name and searches the game's files" },
      "redcode.openTweakRecord": { changes: false, hint: "Asks for a TweakDB record and opens it" },
      "redcode.pack": { changes: true, hint: "Pack: builds the project's mod files" },
      "redcode.packAndInstall": { changes: true, hint: "Pack and Install: builds the project and installs it (through EDGEdeck when it is there)" },
      "redcode.packAndPlay": { changes: true, hint: "Pack and Play: builds the project and swaps it into the running game" },
      "redcode.install": { changes: true, hint: "Install: installs the last pack" },
      "redcode.uninstall": { changes: true, hint: "Uninstall: takes the project's mod out of the game" },
      "redcode.runGame": { changes: true, hint: "Starts Cyberpunk 2077" },
    },
  },
  "edgemodders.edgewave": {
    views: ["edgewave.sounds", "edgewave.project", "edgewave.library", "edgewave.gameAssets"],
    commands: {
      "edgewave.open": { changes: false, hint: "Asks for a sound and opens it in EDGEwave" },
      "edgewave.voiceLines": { changes: false, hint: "Opens the voice lines" },
      "edgewave.refreshSounds": { changes: false, hint: "Reads the sounds again" },
    },
  },
  // The rest of the tools built into EDGEkit, from their package.json as built into EDGEkit 1.143.4 (2026-12-27):
  // EDGEmat 0.5.0, EDGEfx 0.1.0, EDGEanim 0.1.0, EDGEhack 0.1.5, EDGEfab 0.2.1, EDGEmap 0.2.0, EDGEquest 0.1.1,
  // REDsave 0.2.0. What only reads or opens is listed as no change; what makes, imports, clears, uses a paid service
  // or starts the game asks first. Their other title-bar commands come in as changes, as for every default.
  "edgemodders.edgemat": {
    views: ["edgemat.desk", "edgemat.project", "edgemat.library", "edgemat.find"],
    commands: {
      "edgemat.find": { changes: false, hint: "Find...: searches the game's materials, in the Find view" },
      "edgemat.clearFind": { changes: false, hint: "Clears what Find found" },
      "edgemat.searchLibrary": { changes: false, hint: "Filters Game Materials by name" },
      "edgemat.clearSearch": { changes: false, hint: "Clears the filter on Game Materials" },
      "edgemat.refreshProject": { changes: false, hint: "Reads the project's materials again" },
      "edgemat.showLog": { changes: false, hint: "Shows EDGEmat's log" },
      "edgemat.wiki": { changes: false, hint: "Opens EDGEmat's wiki" },
      "edgemat.newMaterial": { changes: true, hint: "New Material...: makes a new material" },
      "edgemat.saveToProject": { changes: true, hint: "Save to Project...: writes a material into the project" },
      "edgemat.deskToProject": { changes: true, hint: "Add the Desk to Project...: writes the Desk's materials into the project" },
      "edgemat.clearDesk": { changes: true, hint: "Clear the Desk...: takes everything off the Desk" },
      "edgemat.rebuildLibrary": { changes: true, hint: "Rebuild Game Materials: reads all the game's materials again" },
    },
  },
  "edgemodders.edgefx": {
    views: ["edgefx.create", "edgefx.desk", "edgefx.project", "edgefx.library", "edgefx.effects"],
    commands: {
      "edgefx.openEffect": { changes: false, hint: "Asks for one of the game's effects and opens it" },
      "edgefx.find": { changes: false, hint: "Find an Effect: searches the game's effects, in the Effects view" },
      "edgefx.showAll": { changes: false, hint: "Shows all the game's effects again" },
      "edgefx.refresh": { changes: false, hint: "Reads the game's effects again" },
      "edgefx.openDocs": { changes: false, hint: "Opens EDGEfx's docs" },
      "edgefx.create": { changes: true, hint: "New Effect: starts a new effect" },
      "edgefx.stop": { changes: true, hint: "Stop What Plays in the Game: stops the effect playing in the running game" },
      "edgefx.gameTab": { changes: true, hint: "Run Game in a Tab: starts the game in an editor tab" },
    },
  },
  "edgemodders.edgeanim": {
    views: ["edgeanim.create", "edgeanim.desk", "edgeanim.project", "edgeanim.library", "edgeanim.game"],
    commands: {
      "edgeanim.openClip": { changes: false, hint: "Asks for an animation and opens it" },
      "edgeanim.refresh": { changes: false, hint: "Reads EDGEanim's views again" },
      "edgeanim.game.filter": { changes: false, hint: "Filters the game's animations" },
      "edgeanim.game.clear": { changes: false, hint: "Clears the filter on the game's animations" },
      "edgeanim.wiki": { changes: false, hint: "Opens Animations in the wiki" },
      "edgeanim.open": { changes: true, hint: "New Animation: starts a new animation" },
      "edgeanim.new": { changes: true, hint: "New Animation from Scratch...: starts an animation with nothing in it" },
      "edgeanim.importGlb": { changes: true, hint: "Import a GLB...: brings an animation in from a GLB file" },
    },
  },
  "edgemodders.edgehack": {
    views: ["edgehack.desk", "edgehack.project", "edgehack.library", "edgehack.quickhacks"],
    commands: {
      "edgehack.openQuickhack": { changes: false, hint: "Asks for one of the game's quickhacks and opens it" },
      "edgehack.quickhacks.filter": { changes: false, hint: "Filters the game's quickhacks" },
      "edgehack.quickhacks.clearFilter": { changes: false, hint: "Clears the filter on the quickhacks" },
      "edgehack.quickhacks.refresh": { changes: false, hint: "Reads the game's quickhacks again" },
      "edgehack.project.refresh": { changes: false, hint: "Reads the project's quickhacks again" },
      "edgehack.library.refresh": { changes: false, hint: "Reads the Library again" },
      "edgehack.wiki": { changes: false, hint: "Opens EDGEhack's wiki" },
      "edgehack.desk.new": { changes: true, hint: "Clone and Modify on the Desk...: copies one of the game's quickhacks to the Desk to change it" },
    },
  },
  "edgemodders.edgefab": {
    views: ["edgefab.desk", "edgefab.library"],
    commands: {
      "edgefab.refresh": { changes: false, hint: "Reads the Desk again" },
      "edgefab.library.refresh": { changes: false, hint: "Reads the Library again" },
      "edgefab.showLog": { changes: false, hint: "Shows EDGEfab's log" },
      "edgefab.importGlb": { changes: true, hint: "Import a GLB...: brings a 3D model in from a GLB file" },
      "edgefab.generate": { changes: true, hint: "Generate from Words...: makes a 3D model through Tripo, with the modder's own key" },
    },
  },
  "edgemodders.edgemap": {
    views: ["edgemap.maps", "edgemap.project", "edgemap.markers", "edgemap.districts", "edgemap.gangs", "edgemap.properties"],
    commands: {
      "edgemap.open": { changes: false, hint: "Opens the map editor" },
      "edgemap.refreshProject": { changes: false, hint: "Reads the project's maps again" },
      "edgemap.openDocs": { changes: false, hint: "Opens EDGEmap's docs" },
      "edgemap.newMap": { changes: true, hint: "New Map: starts a new map" },
      "edgemap.addToProject": { changes: true, hint: "Add to Project: adds the map to the project" },
    },
  },
  "edgemodders.edgequest": {
    views: ["edgequest.projectQuests", "edgequest.gameQuests"],
    commands: {
      "edgequest.find": { changes: false, hint: "Find Quest...: searches the game's quests" },
      "edgequest.check": { changes: false, hint: "Check Quest Mod...: checks a quest mod for problems" },
      "edgequest.refresh": { changes: false, hint: "Reads the game's quests again" },
      "edgequest.refreshProjects": { changes: false, hint: "Reads the project's quests again" },
      "edgequest.showLog": { changes: false, hint: "Shows EDGEquest's log" },
      "edgequest.newQuest": { changes: true, hint: "New Quest...: starts a new quest" },
      "edgequest.rebuildIndex": { changes: true, hint: "Rebuild Quest Index: reads all the game's quests again" },
    },
  },
  "edgemodders.redsave": {
    views: ["redsave.saves"],
    commands: {
      "redsave.openPage": { changes: false, hint: "Opens the Saves page" },
      "redsave.refresh": { changes: false, hint: "Reads the saves again" },
      "redsave.openSavesFolder": { changes: false, hint: "Opens the game's save folder in Windows" },
      "redsave.runGame": { changes: true, hint: "Starts Cyberpunk 2077" },
      "redsave.clearOldSaves": { changes: true, hint: "Clear Old Saves...: keeps the newest saves of each playthrough and moves the rest to a loadout" },
      "redsave.newLoadout": { changes: true, hint: "New Loadout...: makes a set of saves kept outside the game's save folder" },
      "redsave.undoMove": { changes: true, hint: "Undo the Last Move: puts the last moved saves back" },
    },
  },
};

/** A string from package.json that is a name: a title such as "%deploy.title%" is a key into package.nls.json. */
const plain = (x: unknown): string | undefined => (typeof x === "string" && x && !x.startsWith("%") ? x : undefined);

function contributed(ext: InstalledExtension) {
  const c = ext.packageJSON.contributes ?? {};
  const viewList = Object.values(c.views ?? {}).flat();
  const views = new Set(viewList.map((v) => v.id));
  const viewNames = new Map(viewList.map((v) => [v.id, plain(v.name)]));
  const list = Array.isArray(c.commands) ? c.commands : c.commands ? [c.commands] : [];
  const commands = new Set(list.map((x) => x.command));
  const titles = new Map(list.flatMap((x) => (plain(x.title) ? [[x.command, plain(x.title)!] as const] : [])));
  // "$(rocket)" is the rocket icon; a path to an image says nothing in words.
  const icons = new Map(list.flatMap((x) => (typeof x.icon === "string" && /^\$\([\w-]+\)$/.test(x.icon) ? [[x.command, x.icon.slice(2, -1).replace(/-/g, " ")] as const] : [])));
  return { views, viewNames, commands, titles, icons, menus: c.menus ?? {} };
}

type Contributed = ReturnType<typeof contributed>;

/** The view a menu item's when clause names ("view == edgedeck.mods"), if any. */
const viewIn = (when: string | undefined) => /\bview\s*==\s*'?([\w.-]+)'?/.exec(when ?? "")?.[1];

/** Menus in the order a modder most likely meets them; the first that has the command says where it is. */
const MenuOrder = ["view/title", "view/item/context", "editor/title", "editor/context", "explorer/context", "commandPalette"];

/** The command's button: its name and where it is, from the extension's menus. */
function buttonOf(id: string, rule: CommandRule, c: Contributed): Button {
  const head = rule.hint?.split(":")[0];
  const title = c.titles.get(id) ?? (head && head !== rule.hint ? head : id.slice(id.lastIndexOf(".") + 1));
  const icon = c.icons.get(id);
  for (const menu of MenuOrder) {
    // "navigation@2" is the group navigation, second: a button on the bar, as "inline" is beside an item.
    const isInline = (i: MenuItem) => ["navigation", "inline"].includes(i.group?.split("@")[0] ?? "");
    const items = (c.menus[menu] ?? []).filter((i) => i.command === id && !(menu === "commandPalette" && i.when === "false"));
    // A command both on the bar and in the ... menu is pointed at on the bar, where it shows.
    const item = items.find(isInline) ?? items[0];
    if (!item) continue;
    const view = viewIn(item.when);
    const viewName = view ? `the ${c.viewNames.get(view) ?? view} view` : "the view";
    const inline = isInline(item);
    const place =
      menu === "view/title"
        ? inline
          ? `the ${icon ? `${icon} ` : ""}button at the top of ${viewName}`
          : `the ... menu at the top of ${viewName}`
        : menu === "view/item/context"
          ? inline
            ? `the ${icon ? `${icon} ` : ""}button beside an item in ${viewName}, when the mouse is over it`
            : `the menu when you right-click an item in ${viewName}`
          : menu === "editor/title"
            ? `the ${icon ? `${icon} ` : ""}button at the top right of the editor`
            : menu === "editor/context"
              ? "the menu when you right-click in the editor"
              : menu === "explorer/context"
                ? "the menu when you right-click a file in the Explorer"
                : "the Command Palette (Ctrl+Shift+P)";
    return { title, place, menu, ...(view ? { view } : {}) };
  }
  return { title, place: "the Command Palette (Ctrl+Shift+P)" };
}

/** The extension's own "edgeguide" key, checked, or undefined when it has none or it is not usable. */
function own(raw: unknown): Contract | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const views = Array.isArray(r.views) ? r.views.filter((v): v is string => typeof v === "string") : [];
  const commands: Record<string, CommandRule> = {};
  if (r.commands && typeof r.commands === "object") {
    for (const [id, rule] of Object.entries(r.commands as Record<string, unknown>)) {
      const x = (rule ?? {}) as Record<string, unknown>;
      // Anything not plainly false counts as a change, so a mistake asks rather than not.
      commands[id] = { changes: x.changes !== false, ...(typeof x.hint === "string" ? { hint: x.hint.slice(0, 200) } : {}) };
    }
  }
  return {
    views,
    commands,
    ...(typeof r.reveal === "string" ? { reveal: r.reveal } : {}),
    ...(typeof r.state === "string" ? { state: r.state } : {}),
  };
}

/** The contracts of every installed extension that has one (its own, else EDGEguide's default). */
export function readContracts(extensions: readonly InstalledExtension[]): ExtensionContract[] {
  const out: ExtensionContract[] = [];
  for (const ext of extensions) {
    const mine = own(ext.packageJSON.edgeguide);
    const base = mine ?? Defaults[ext.id];
    if (!base) continue;
    const c = contributed(ext);
    const { views, commands } = c;
    const dropped: string[] = [];
    const keepViews = base.views.filter((v) => views.has(v) || (dropped.push(`view ${v}: not contributed`), false));
    const keepCommands: Record<string, CommandRule> = {};
    const buttons: Record<string, Button> = {};
    for (const [id, rule] of Object.entries(base.commands)) {
      if (commands.has(id)) {
        keepCommands[id] = rule;
        buttons[id] = buttonOf(id, rule, c);
      } else dropped.push(`command ${id}: not contributed`);
    }
    // Before an extension has its own key: every command in its views' title bars and ... menus, so a
    // tour can point at any of them. One the default does not describe counts as a change, so it asks.
    // A title bar's command takes no argument, unlike an item's.
    if (!mine) {
      for (const item of c.menus["view/title"] ?? []) {
        const id = item.command;
        const view = viewIn(item.when);
        if (!id || keepCommands[id] || !commands.has(id) || !view || !keepViews.includes(view)) continue;
        keepCommands[id] = { changes: true };
        buttons[id] = buttonOf(id, keepCommands[id], c);
      }
    }
    const keepCommand = (id: string | undefined) => {
      if (!id) return undefined;
      if (commands.has(id)) return id;
      dropped.push(`command ${id}: not contributed`);
      return undefined;
    };
    const reveal = keepCommand(base.reveal);
    const state = keepCommand(base.state);
    out.push({
      extension: ext.id,
      version: ext.packageJSON.version ?? "",
      source: mine ? "own" : "EDGEguide's default",
      views: keepViews,
      commands: keepCommands,
      ...(reveal ? { reveal } : {}),
      ...(state ? { state } : {}),
      dropped,
      buttons,
    });
  }
  return out;
}

/** The command's rule and owner, or undefined when no contract lists it. */
export function findCommand(contracts: readonly ExtensionContract[], id: string): { contract: ExtensionContract; rule: CommandRule } | undefined {
  for (const contract of contracts) {
    const rule = contract.commands[id];
    if (rule) return { contract, rule };
  }
  return undefined;
}

/**
 * Whether pressing a tour step's button in the panel asks the modder first: yes when it may change
 * things, unless its title ends in "..." (the convention for a command that asks for more, such as a
 * name, before it does anything; Escape cancels it there).
 */
export function pressAsks(rule: CommandRule, title: string): boolean {
  return rule.changes && !/(\.\.\.|…)$/.test(title.trim());
}

/** The contract that lists the view, or undefined. */
export function findView(contracts: readonly ExtensionContract[], id: string): ExtensionContract | undefined {
  return contracts.find((c) => c.views.includes(id));
}

# Hand tests

The tests that need a person at the editor. The unit tests (`npm test`, 17 since 0.0.13) cover the server, the window's key, two windows side by side, the tools' checks, tour titles, button places and the starting contracts; these cover what only shows on screen. Results go in the [design](design.html) ("G1 as built", "Tours") and on the dashboard.

Written 2026-12-04 from the design's "G1 as built" and "Tours". Each needs Claude Code signed in. Test 5 was added on 2026-12-18 with 0.0.7, which also changed the setup: no sign-in, and any number of windows.

## Setup, for every test

| Step | Do | Expect |
|---|---|---|
| S1 | Install `edgeguide-0.0.13.vsix` (in the EDGEguide repo, or `npm run package`) in EDGEkit or VS Code: Extensions view, **...**, **Install from VSIX...**. Reload every open window | Every window's status bar shows **EDGEguide** with a compass, and no "(other window)" |
| S2 | Only once per PC, in PowerShell or Git Bash, on one line (**Connect an Assistant (MCP)...** in the Steps panel's **...** menu copies it): `claude mcp add --transport http --scope user edgeguide 'http://127.0.0.1:${EDGEGUIDE_PORT:-41822}/mcp' --header 'Authorization: Bearer ${EDGEGUIDE_KEY:-none}'`. If it says edgeguide exists already, first `claude mcp remove --scope user edgeguide` | "Added HTTP MCP server edgeguide" |
| S3 | Start a new Claude Code chat in the window, then `/mcp` | **edgeguide** is connected, with no sign-in |

Start each test in a new Claude Code chat, and don't name EDGEguide in the question: the modder doesn't know it.

## 1. A Deploy that completes (G1)

The last step of G1's test (2026-11-27 stopped at "Quit the game first").

**Before:** this Deploy writes to the game folder EDGEdeck is set to, as EDGEdeck's own **Deploy** does. Close the game. Use the library you would deploy anyway, or a scratch library and a fake game folder as on 2026-11-27.

| Step | Do | Expect |
|---|---|---|
| 1.1 | Ask "Use EDGEguide to deploy my mods in EDGEdeck" | Claude Code asks before `ui_run` (`edgedeck.deploy`), Yes or No |
| 1.2 | **Yes** | EDGEdeck's Deploy runs and finishes; its Mods view shows the mods deployed |
| 1.3 | Read Claude's answer | It says the Deploy finished (or, after 20 s, that it may still be running) |

**Report:** each step as seen, and whether Claude used `ui_run` or EDGEchat's `edgedeck_deploy`.

## 2. Tours: Back and Close (0.0.2)

Steps already seen on 2026-11-28: the tour showed and went to its last step.

| Step | Do | Expect |
|---|---|---|
| 2.1 | Ask "How do I turn a mod off in EDGEdeck?" | The **Steps** tab opens in the bottom panel at "Step 1 of N"; the step's view opens. Claude answers in one short line |
| 2.2 | **Next** | Step 2 shows and opens its place |
| 2.3 | **Back** | Step 1 shows again |
| 2.4 | **Close** | The tour ends; the panel says the tour was closed and lists past tours |

**Report:** each step, and how long Claude's chat answer was.

## 3. Question titles and Delete (0.0.4, 0.0.5)

| Step | Do | Expect |
|---|---|---|
| 3.1 | After test 2, look at **Past tours** in the Steps panel | The tour is named by the question asked, or a short summary of it, not by its first note |
| 3.2 | Ask a second how-to question, then **Done** or **Close** | Two past tours, numbered, newest first |
| 3.3 | **Delete** on one | It leaves the list at once |
| 3.4 | Reload the window | The deleted tour stays gone; the other is still listed |
| 3.5 | **Replay** on the other | It shows again from step 1 |

**Report:** each step, with the titles shown.

## 4. Press it here (0.0.6)

| Step | Do | Expect |
|---|---|---|
| 4.1 | Ask "How do I save my current mods as a loadout?" | A step says "Look for **Save as new loadout...**: the ... menu at the top of the Mods view", with a **Save as new loadout...** button and "or press it here" |
| 4.2 | Press that button | EDGEdeck's name box opens, with no OK before it |
| 4.3 | Escape | Nothing saved |
| 4.4 | Ask "How do I deploy my mods?" | A step shows a **Deploy** button to press |
| 4.5 | Press it | The editor asks "Deploy?" with what it does, and OK. **Cancel**: nothing runs (OK would deploy to the game folder) |

**Report:** each step, and anything Claude pressed or ran by itself (it should press nothing).

## 5. Each window its own (0.0.7)

**Before:** two editor windows open on different folders, with a Claude Code chat started in each after the setup. Nothing here changes anything.

| Step | Do | Expect |
|---|---|---|
| 5.1 | In the first window's chat, ask "Where do I see which of my mods clash in EDGEdeck?" | The tour shows in the first window. Nothing changes in the second |
| 5.2 | In the second window's chat, ask "How do I save my mods as a loadout in EDGEdeck?" | Its own tour shows in the second window. The first window still shows its tour, at the step it was at |
| 5.3 | **Next** in the second window | Only the second window moves on |
| 5.4 | Close the first window, then ask a how-to question in the second window's chat | A new tour shows there, with no reconnecting |
| 5.5 | Reload the second window (Command Palette, **Developer: Reload Window**) and ask again in its chat | A tour shows there; `/mcp` says edgeguide is connected |

**Report:** each step, and which window each tour showed in.

## EDGEweb's run, 2026-12-31 (0.0.12)

Test 1 in a scratch EDGEkit with EDGEdeck 0.37.0, a made-up library and game folder, a scripted MCP client: 1.2 as expected (`ui_run edgedeck.deploy` ran the Deploy: "Deployed: 2 files for 1 mod. 3 mods in the game now.", every row deployed, the new file in the made-up game folder); 1.3's tool half as expected (the answer came after the Deploy was done, at 2.3 s). Passed by EDGEweb's run. Its suggestion, done in 0.0.13: the answer said only "Ran edgedeck.deploy (edgemodders.edgedeck)."; it now ends "it finished." (or says it is still running after 20 s). Left for the owner: 1.1 in their own chat, Claude's words at 1.3, and which path Claude took. Not run: a command over 20 s.

## EDGEweb's run, 2026-12-30 (0.0.12)

In EDGEkit 1.143.4 at 316104e (two windows of a scratch copy), a scripted MCP client in place of Claude Code. Test 5 (and the window halves of 4.1 and 4.4): 5.1, 5.2, 4.4, 5.5 and 5.4 as expected: each window its own tour, the second window kept working on the same connection after the first closed, Deploy's step with the ring round the rocket button (not pressed). Passed by EDGEweb's run for the window halves; left for the owner: the same questions typed into their own Claude Code chat panel. Test 1's Deploy (1.2, 1.3) waits for the game to be closed, on a made-up game folder.

## Run by script, 2026-12-27 (0.0.12)

The ring round the button, in a scratch copy of EDGEkit's build-only run 52062966828 (the first build with `edgekit.pointAt`), tours started through `tools/call.mjs`, the Steps panel's own Next, Back and Close pressed: 12 of 12 (EDGEkit's design, "Pointing at a button", has the list). EDGEmap's buttons in a view's own header and its ... menu, EDGEdeck's and REDsave's on the side bar's top bar, Escape, pressing the button, and Close. Deploy and Run Game were pointed at, not pressed. Not seen by a person yet.

## Checked by script, 2026-12-27 (0.0.11)

The starting contracts of the eight tools added, against the copies built into the installed EDGEkit 1.143.4: every view and command they name is in that tool's `package.json`, under the same id, and none needs an item. EDGEguide's own `readContracts` over all eleven built-in tools reads each as EDGEguide's default, drops nothing, and finds a name for every button (EDGEmat 19 commands, EDGEfx 18, REDcode 32, ...). The unit tests check that every built-in tool has a default and that each command belongs to its tool. Not yet seen in an editor window.

## Run by script, 2026-12-21 (0.0.10)

The 24 checks of 0.0.9 below, and one more: a Steps panel button reached with the keyboard shows a thin cyan ring (EDGEfx's `--edge-focus`, rgb(25, 243, 255)), where the theme's focus colour is its yellow. 25 of 25.

## Run by script, 2026-12-20 (0.0.9)

The 22 checks of 0.0.8 below again, and two more: the Steps panel's **...** menu has **Connect an Assistant (MCP)...**, and it opens a window that says what the line does, with **Copy the Line** and **Cancel**. 24 of 24. Copy the Line was not pressed (it would replace what is on the clipboard); a unit test checks that the line is the README's.

## Run by script, 2026-12-19 (0.0.8)

The same steps as below in two windows of a scratch EDGEkit 1.143.3 with EDGEdeck 0.37.0, 19 of 19 again, and three checks of the buttons' states (`media/buttons.css`, EDGEfx's): yellow border and text when pointed at, a stronger fill when held, the main button's words unchanged, no answer from a button that cannot be used, and a flash on each click that is gone after 0.1 s. Not seen by a person yet.

EDGEdeck's `vortexStagingPath` pointed at a folder with one mod: on the real one (19,320 files in 15,130 folders) EDGEdeck 0.37.0 counts every file as it starts, for 20 to 25 s on the dev PC, and no other extension that starts after it runs until it is done.

## Run by script, 2026-12-18 (0.0.7)

In the EDGEkit session, after the owner's go to have it tested: two windows of a scratch EDGEkit 1.143.2, EDGEdeck 0.34.2 on an empty library and a fake game folder. The script started the tours through `tools/call.mjs`, in place of a chat, and pressed the Steps panel's own buttons. Run twice, 19 of 19 checks each time.

| Steps | Seen |
|---|---|
| S1 | Both status bars say EDGEguide, with no "(other window)" |
| 2.2 to 2.4 | Next, Back and Close work; after Close, "Tour closed" and the past tours |
| 3.2 to 3.5 | Two past tours, newest first; Delete takes one off at once and it stays gone after a reload; Replay shows the other from step 1 |
| 4.2, 4.3 | **Save as new loadout...** opens EDGEdeck's name box with no question before it; Escape closes it |
| 4.5 | **Deploy** asks "Deploy?" with what it does, OK and Cancel; after Cancel the fake game folder is untouched |
| 5.1 to 5.5, the windows' half | Each tour only in its own window; Next moves only that one; a tour shows after a reload (on a new port) and after the other window closes; a wrong key gets HTTP 401 |

The same day a real Claude, started by a script with each window's variables, was asked the questions of 5.1 and 5.2 at once: each made a tour in its own window, named by the question word for word (3.1), and answered in one or two short lines (2.1).

**Left, all in the chat panel:** 4.1 and 4.4 (Claude names the button in its step), 5.1, 5.2, 5.4 and 5.5 typed into a chat, and test 1.

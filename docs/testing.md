# Hand tests

The tests that need a person at the editor. The unit tests (`npm test`, 13 since 0.0.6) cover the server, the sign-in, the tools' checks, tour titles and button places; these cover what only shows on screen. Results go in the [design](design.html) ("G1 as built", "Tours") and on the dashboard.

Written 2026-12-04 from the design's "G1 as built" and "Tours". None of the four has a step a script can run: each needs Claude Code signed in.

## Setup, for every test

| Step | Do | Expect |
|---|---|---|
| S1 | Install `edgeguide-0.0.6.vsix` (in the EDGEguide repo, or `npm run package`) in EDGEkit or VS Code: Extensions view, **...**, **Install from VSIX...**. Reload the window | The status bar shows **EDGEguide** with a compass |
| S2 | Only once per PC: in a terminal, `claude mcp add --transport http --scope user edgeguide http://127.0.0.1:41822/mcp` | Claude Code lists `edgeguide` in `/mcp` |
| S3 | In Claude Code, `/mcp`, **edgeguide**, **Authenticate** | The browser and the editor show the same code; **Allow** in the editor; "Signed in and connected to edgeguide" |
| S4 | Keep one editor window open with EDGEguide | Only one window listens on port 41822 (calls going to the focused window are not built yet) |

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

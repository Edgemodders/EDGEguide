# EDGE<span class="y">guide</span> docs

EDGEguide lets Claude Code show a modder how the EDGE tools work, in the editor itself: it opens the right view, selects the item, points at the button and runs the tool's own command while the modder watches. An Edgemodders extension for [EDGEkit](https://github.com/Edgemodders/EDGEkit) and VS Code, used through [EDGEchat](https://github.com/Edgemodders/EDGEchat), the EDGE plugin for Claude Code.

| Document | What it covers |
|---|---|
| [Hand tests](testing.html) | The tests that need a person at the editor, with the setup |
| [Design](design.html) | What EDGEguide is and is not, the facts it rests on, the tools, the contract with the EDGE extensions, phases G0 to G4 and the G0 decisions |

## Roadmap status

As of 2026-12-18.

| Phase | Status |
|---|---|
| G0 Decide | Done 2026-11-25: [the decisions](design.html#g0-decisions) |
| G1 Skeleton | Built 2026-11-26; its hand test passed but for a Deploy that completes ([G1 as built](design.html#g1-as-built)). From 0.0.7 (2026-12-18) every editor window has its own server ([A server in each window](design.html#a-server-in-each-window)) |
| G2 Select | Not started |
| G3 Hints | Under way: tours in the Steps panel, past tours and Press it here are built ([Tours](design.html#tours)) |
| G4 Ship | Not started |

Source code and issues: [github.com/Edgemodders/EDGEguide](https://github.com/Edgemodders/EDGEguide)

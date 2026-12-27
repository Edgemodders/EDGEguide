<p align="center">
  <img src="docs/assets/brand/banner.png" alt="EDGEguide: an Edgemodders extension for Cyberpunk 2077. Lets Claude show you the EDGE tools in the editor, step by step. For EDGEkit and VS Code, gives an MCP server, MIT." width="100%">
</p>

<p align="center">
  <a href="https://edgemodders.github.io/EDGEguide/"><img src="docs/assets/brand/badges/docs.svg" alt="docs: read the docs"></a>
  <img src="docs/assets/brand/badges/status.svg" alt="status: G1 built">
  <img src="docs/assets/brand/badges/game.svg" alt="game: Cyberpunk 2077">
  <img src="docs/assets/brand/badges/for.svg" alt="for: EDGEkit and VS Code">
  <a href="LICENSE"><img src="docs/assets/brand/badges/license.svg" alt="license: MIT"></a>
</p>

EDGEguide lets Claude show you how the EDGE tools work, in the editor itself. Ask "show me how to put my project into the game", and Claude opens REDcode's Project view, points at **Pack and Install**, runs it once you agree, then opens EDGEdeck with your mod selected and points at **Deploy**.

It is an editor extension with a local MCP server that [Claude Code](https://code.claude.com/docs/en/overview) connects to through [EDGEchat](https://github.com/Edgemodders/EDGEchat), the EDGE plugin. It works in [EDGEkit](https://github.com/Edgemodders/EDGEkit) and in VS Code.

**[Docs](https://edgemodders.github.io/EDGEguide/)** · [Design](https://edgemodders.github.io/EDGEguide/design.html) · [EDGEkit](https://github.com/Edgemodders/EDGEkit) · [EDGEchat](https://github.com/Edgemodders/EDGEchat)

> [!NOTE]
> **Status: G1 built (2026-11-26), its hand test partly run (2026-11-27).** There is no release. In the editor, Claude Code signed in, opened EDGEdeck's Mods view and asked before starting Deploy; a Deploy that completes is still to see. The skeleton works in its tests: an MCP server in the editor, and three tools (`ui_state`, `ui_open`, and `ui_run`, which asks before every command). Tours (0.0.2, 2026-11-28): Claude can show the steps in the editor, one short note at a time with Back, Next and Close, in the Steps panel; seen working on the owner's laptop, as were the past tours with Replay (0.0.3). In 0.0.4 each past tour is named by the question asked; 0.0.5 adds Delete; 0.0.6 lets you press a step's button in the panel, asking OK before a change. **0.0.7 (2026-12-18): every editor window has its own EDGEguide, so guidance shows in the window you ask in, with no sign-in.** 0.0.11 (2026-12-27) knows the views and buttons of every EDGE tool built into EDGEkit, eleven in all. 0.0.12 (2026-12-27) draws a ring round the button with the step's note beside it, in an EDGEkit with `edgekit.pointAt` (its next release). Next: that Deploy, the ... menu opened with the item marked, then G2, selecting items in the EDGE tools' views. See the [design](https://edgemodders.github.io/EDGEguide/design.html#tours).

## License

MIT. See [LICENSE](LICENSE).

EDGEguide is not affiliated with Microsoft, Anthropic or CD PROJEKT RED. Visual Studio Code is a trademark of Microsoft. Claude and Claude Code are trademarks of Anthropic. Cyberpunk 2077 is a trademark of CD PROJEKT.

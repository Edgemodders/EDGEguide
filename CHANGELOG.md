# Changelog

## Unreleased

**G1, the skeleton** (0.0.1, not published). An MCP server in the editor on `http://127.0.0.1:41822/mcp` that Claude Code signs in to: your browser shows a code and the editor asks you to Allow or Deny. Three tools: `ui_state` (what is open, and what EDGEguide can open and run), `ui_open` (a view, a file at a line, or a command that changes nothing) and `ui_run` (an EDGE command that may change files or the game folder; Claude Code asks you before every one). It runs only the EDGE extensions' own commands, starting with EDGEdeck's, REDcode's and EDGEwave's. **EDGEguide: Show Status** and **Sign Out an Assistant...** in the Command Palette.

**Tours** (0.0.2, not published). When you ask Claude how to do something in the EDGE tools, it can show you the steps in the editor instead of a long answer: the **EDGEguide: Steps** panel shows one short note at a time with **Back**, **Next** and **Close**, and each step opens the view or file it is about. A step can name the button to press and where it is, such as "the rocket button at the top of the Mods view"; a tour never presses a button for you. In a file, the note also shows at its line.

**Past tours** (0.0.3, not published). When no tour is showing, the Steps panel lists your last 10 tours, numbered, newest first, each with a **Replay** button that shows it again from the first step. The list stays after a restart. Each tour is named by the question you asked, or a short summary of it (0.0.4), and has a **Delete** button that takes it off the list (0.0.5).

**Press it here** (0.0.6, not published). A step about a button or menu item, such as **Save as new loadout...** in the Mods view's ... menu, shows a copy of it in the Steps panel. Pressing it does what choosing it there does; for one that changes something, such as **Deploy**, the editor asks you first and it runs only after OK. A tour can now point at every button and menu item in the EDGE tools' views, not just a few of EDGEdeck's.

**Each window its own** (0.0.7, not published). With several editor windows open, Claude now shows you things in the window you ask in; before, one window answered for all of them. There is no sign-in any more: each window gives its own chats its address and key. If you added EDGEguide to Claude Code before, remove it and add it again with the new command (the README, "Connect Claude Code"), then start new chats.

**Buttons that answer** (0.0.8, not published). The Steps panel's buttons turn yellow when you point at them and flash when you press them, as in the other EDGE tools.

**Connect an Assistant (MCP)...** (0.0.9, not published). The Steps panel's ... menu has it, as the other EDGE tools do: it copies the one line that connects Claude Code to EDGEguide, for every editor window at once.

**A cyan focus ring** (0.0.10, not published). A Steps panel button reached with the keyboard shows a thin cyan ring, as in the other EDGE tools; the theme's yellow read as a button switched on.

**Every tool built into EDGEkit** (0.0.11, not published). Claude can now open the views and point at the buttons of EDGEmat, EDGEfx, EDGEanim, EDGEhack, EDGEfab, EDGEmap, EDGEquest and REDsave too, not only EDGEdeck's, REDcode's and EDGEwave's. What only reads or opens runs at once; what makes, imports, clears, uses an online service or starts the game asks you first.

**A ring round the button** (0.0.12, not published). In EDGEkit, a step about a button at the top of a view draws a ring round the button itself, with the step's note beside it; a button in the view's **...** menu gets the ring on the **...** button, with the item's name. It goes at the next step, when you press the button, or with Escape. It needs an EDGEkit with `edgekit.pointAt` (after 1.143.4); in VS Code the Steps panel works as before.

**Says when a command finished** (0.0.13, not published). After running a command for you, EDGEguide now tells Claude "it finished", or that it is still running after 20 s, so Claude's answer can say which.


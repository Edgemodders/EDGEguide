# EDGEguide

**A preview, not published yet.** EDGEguide lets Claude Code show you the EDGE tools for Cyberpunk 2077 modding in your editor, EDGEkit or VS Code: it opens the right view or file, and runs the EDGE extensions' own commands (such as EDGEdeck's **Deploy** or REDcode's **Pack and Install**) while you watch, so you learn where things are.

## Connect Claude Code

Every editor window runs its own EDGEguide, so Claude shows you things in the window you ask in. Add it to Claude Code once, in PowerShell or a Unix shell, on one line (**Connect an Assistant (MCP)...** in the Steps panel's ... menu copies it):

```
claude mcp add --transport http --scope user edgeguide 'http://127.0.0.1:${EDGEGUIDE_PORT:-41822}/mcp' --header 'Authorization: Bearer ${EDGEGUIDE_KEY:-none}'
```

Then start a new chat. There is no sign-in: each window gives its own chats its address and key. `/mcp` in Claude Code says whether **edgeguide** is connected; if it is not, start a new chat in the window.

## What it can do

| Tool | Does | Asks you first |
|---|---|---|
| `ui_state` | Says what is open, and which views and commands of the EDGE tools it can use | No |
| `ui_open` | Shows a view (EDGEdeck's mods, REDcode's project, TweakDB ...), opens a file at a line, or runs a command that changes nothing | No |
| `ui_run` | Runs an EDGE command that may change files or the game folder | Yes, every time |

It runs only the EDGE extensions' own commands that they (or EDGEguide, until they do) list for it, never any other command. It listens only on this PC (`127.0.0.1`), and only for the chats and terminals of its own window.

**EDGEguide: Show Status** says whether this window's EDGEguide is ready and when a chat last used it.

[Docs](https://edgemodders.github.io/EDGEguide/) · [Source](https://github.com/Edgemodders/EDGEguide) · MIT

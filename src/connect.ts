// "Connect an Assistant (MCP)...", in the Steps panel's "..." menu as in every EDGE tool with an MCP server (the
// owner, 2026-12-20). EDGEguide's differs: one line for every window, and only a chat started in one of them can use
// it, since each window gives its own chats its address and key. It goes once EDGEchat's plugin brings the server
// (EDGEchat#10), or a player would have it twice.
import { KeyVariable, PortVariable } from "./server";

/** The one line for Claude Code, for PowerShell and Unix shells: the single quotes keep ${...} for Claude Code to fill in. */
export const ConnectCommand =
  `claude mcp add --transport http --scope user edgeguide 'http://127.0.0.1:\${${PortVariable}:-41822}/mcp' --header 'Authorization: Bearer \${${KeyVariable}:-none}'`;

/** What the modder reads before copying it. */
export const ConnectDetail = [
  "Copy one line, run it once in PowerShell or a Unix shell, then start a new Claude Code chat in this editor.",
  "It covers every editor window on this PC: each chat shows you things in the window it was started in. A chat started outside the editor cannot use EDGEguide.",
  "If Claude Code says edgeguide exists already, it is connected.",
].join("\n\n");

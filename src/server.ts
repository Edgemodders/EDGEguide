// EDGEguide's MCP server: Streamable HTTP on 127.0.0.1, stateless, JSON responses, as REDnode's
// (packages/overlay/mcp.js). Every editor window runs its own, on a port of its own and with a key of
// its own (design, "A server in each window"), so a chat's guidance shows in the window it is in. Both
// reach the Claude Code of that window through its environment (EDGEGUIDE_PORT, EDGEGUIDE_KEY), which
// Claude Code puts into the server's address and Authorization header.
//
// Every request must name this server in Host, and a browser's Origin must be the server too, so a web
// page cannot reach it (DNS rebinding included), and carry this window's key.
// No vscode import: the tests run it in plain Node.

import * as crypto from "node:crypto";
import * as http from "node:http";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

/** The variables a window's Claude Code finds its EDGEguide by. */
export const PortVariable = "EDGEGUIDE_PORT";
export const KeyVariable = "EDGEGUIDE_KEY";

// Below Windows' own range for outgoing connections (49152 and up), so a pick is rarely taken.
const FirstPort = 42000;
const LastPort = 48999;
const MaxTries = 20;

export interface ServerHost {
  log(line: string): void;
  /** A new MCP server with EDGEguide's tools, one per request (stateless). */
  build(): McpServer;
  /**
   * The port and key, for the environment of what this window starts. Called inside start(), before
   * listening, because Claude Code may start a chat in the same moment; again if the port was taken.
   */
  announce(port: number, key: string): void;
  /** Listening started or stopped, or a chat used the server. */
  changed?(state: ServerState): void;
  /** Picks a port to try; a random one unless a test sets it. */
  pickPort?(): number;
}

export interface ServerState {
  listening: boolean;
  port: number;
  /** When a chat last called this window's server (ms), or null. */
  lastUsed: number | null;
}

export interface GuideServer {
  start(): void;
  stop(): Promise<void>;
  state(): ServerState;
}

const digest = (s: string) => crypto.createHash("sha256").update(s).digest();

export function createServer(host: ServerHost): GuideServer {
  const key = crypto.randomBytes(32).toString("base64url");
  const expected = digest(`Bearer ${key}`);
  const pick = host.pickPort ?? (() => crypto.randomInt(FirstPort, LastPort + 1));
  let server: http.Server | null = null;
  let port = 0;
  let tries = 0;
  let stopped = true;
  let listening = false;
  let lastUsed: number | null = null;

  const state = (): ServerState => ({ listening, port, lastUsed });

  async function handle(req: http.IncomingMessage, res: http.ServerResponse) {
    const here = [`127.0.0.1:${port}`, `localhost:${port}`];
    const origin = req.headers.origin;
    if (!here.includes(req.headers.host ?? "") || (origin && origin !== "null" && !here.some((h) => origin === `http://${h}`))) {
      res.writeHead(403).end();
      return;
    }
    if (new URL(req.url ?? "/", "http://localhost").pathname !== "/mcp") {
      res.writeHead(404).end();
      return;
    }
    if (!crypto.timingSafeEqual(digest(req.headers.authorization ?? ""), expected)) {
      // Claude Code shows this text in /mcp. No WWW-Authenticate: there is nothing to sign in to.
      res.writeHead(401, { "content-type": "text/plain" }).end("This is not the key of this editor window's EDGEguide. Start a new chat in the window.");
      return;
    }
    if (req.method !== "POST") {
      res.writeHead(405, { allow: "POST" }).end(); // stateless: no server-sent stream, no sessions
      return;
    }
    let body: unknown;
    try {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "null");
    } catch {
      res.writeHead(400).end();
      return;
    }
    lastUsed = Date.now();
    host.changed?.(state());
    const mcp = host.build();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
      enableDnsRebindingProtection: true,
      allowedHosts: here,
    });
    res.on("close", () => {
      void transport.close();
      void mcp.close();
    });
    try {
      await mcp.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (err) {
      host.log(`MCP request failed: ${(err as Error).message}`);
      if (!res.headersSent) res.writeHead(500).end();
    }
  }

  function listen() {
    if (stopped) return;
    tries += 1;
    port = pick();
    host.announce(port, key);
    const s = http.createServer((req, res) => void handle(req, res));
    server = s;
    s.on("error", (err: NodeJS.ErrnoException) => {
      if (server === s) server = null;
      listening = false;
      // Taken, or in a range Windows keeps for itself (Hyper-V's): another one.
      if ((err.code === "EADDRINUSE" || err.code === "EACCES") && tries < MaxTries) {
        host.log(`Port ${port} is not free (${err.code}); trying another`);
        listen();
        return;
      }
      host.log(`Could not listen on port ${port}: ${err.message}`);
      host.changed?.(state());
    });
    s.listen(port, "127.0.0.1", () => {
      listening = true;
      host.log(`MCP server on http://127.0.0.1:${port}/mcp, for this window's chats`);
      host.changed?.(state());
    });
  }

  return {
    start() {
      if (!stopped) return;
      stopped = false;
      tries = 0;
      listen();
    },
    async stop() {
      stopped = true;
      const s = server;
      server = null;
      if (!s) return;
      const wasListening = listening;
      listening = false;
      await new Promise<void>((done) => {
        s.close(() => done());
        s.closeAllConnections?.();
      });
      if (wasListening) host.log("MCP server stopped");
    },
    state,
  };
}

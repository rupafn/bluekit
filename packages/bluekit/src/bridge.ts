import http from "node:http";
import { cleanChange } from "./brief.ts";
import type { BridgeStatus, SavedChange } from "./types.ts";

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|[\w-]+\.localhost)$/;
const isLocal = (url: string) => { try { return LOCAL.test(new URL(url).hostname); } catch { return false; } };

/** Joins the app in the browser to the agent. It only listens on this computer,
 *  and only answers pages that are served from this computer. */
export function createBridge(panel: string) {
  const changes: SavedChange[] = [];
  const waiting = new Set<() => void>();
  let nextId = 1;
  let agentSeen = 0;
  /** When the agent last waited for changes, or worked on some it got that way. 0 means it isn't watching. */
  let watchedAt = 0;
  /** Between two waits and while it edits, the agent is still watching. After that long without a word, it has stopped. */
  const isWatching = () => waiting.size > 0 || (watchedAt > 0 && Date.now() - watchedAt < (changes.some((c) => c.status === "working") ? 300_000 : 20_000));

  const publicList = (): BridgeStatus["changes"] => changes.map(({ id, status, summary, component, target }) => ({ id, status, summary, component, text: target.text, tag: target.tag }));

  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    const host = `http://${req.headers.host}`;
    const send = (code: number, body: unknown, type = "application/json") => {
      res.writeHead(code, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store", ...(origin && isLocal(origin) ? { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", vary: "origin" } : {}) });
      res.end(typeof body === "string" ? body : JSON.stringify(body));
    };
    if (!isLocal(host) || (origin && !isLocal(origin))) return send(403, { error: "BlueKit only works with apps on this computer." });
    if (req.method === "OPTIONS") return send(204, "");

    const url = new URL(req.url ?? "/", host);
    let body: Record<string, any> = {};
    if (req.method === "POST") {
      if (!/^application\/json/.test(req.headers["content-type"] ?? "")) return send(415, { error: "Send JSON." });
      let raw = "";
      for await (const chunk of req) { raw += chunk; if (raw.length > 200_000) return send(413, { error: "That is too much at once." }); }
      try { body = JSON.parse(raw || "{}"); } catch { return send(400, { error: "That isn't valid JSON." }); }
    }

    if (req.method === "GET" && (url.pathname === "/bluekit.js" || url.pathname === "/uiwise.js" /* the old name */)) return send(200, panel, "text/javascript");
    if (req.method === "GET" && url.pathname === "/status") return send(200, { bluekit: true, agent: Date.now() - agentSeen < 90_000, listening: isWatching(), changes: publicList() } satisfies BridgeStatus);

    if (req.method === "POST" && url.pathname === "/changes") {
      try {
        const added = (Array.isArray(body.changes) ? body.changes : []).slice(0, 30).map(cleanChange).map((change): SavedChange => ({ ...change, id: nextId++, status: "waiting", summary: "" }));
        changes.push(...added);
        for (const wake of waiting) wake();
        return send(200, { ids: added.map((c) => c.id) });
      } catch (error) { return send(400, { error: (error as Error).message }); }
    }

    // The rest is for the agent. Browsers always send an origin on these, so pages can't call them.
    if (origin) return send(403, { error: "Only the agent can do this." });
    if (req.method === "POST" && url.pathname === "/agent/take") {
      agentSeen = Date.now();
      const ready = () => changes.filter((c) => c.status === "waiting");
      const wait = Math.min(Number(body.wait) || 0, 50) * 1000;
      if (!ready().length && wait) {
        await new Promise<void>((resolve) => {
          const done = () => { waiting.delete(done); clearTimeout(timer); resolve(); };
          const timer = setTimeout(done, wait);
          waiting.add(done);
          res.on("close", done);
        });
      }
      agentSeen = Date.now();
      if (res.destroyed) { watchedAt = 0; return; } // The person stopped the agent. Whatever comes next stays in the queue.
      if (wait) watchedAt = Date.now();
      const taken = ready();
      for (const change of taken) change.status = "working";
      return send(200, { changes: taken });
    }
    if (req.method === "POST" && url.pathname === "/agent/finish") {
      agentSeen = Date.now();
      if (watchedAt) watchedAt = Date.now();
      const change = changes.find((c) => c.id === body.id);
      if (!change) return send(404, { error: `There is no change ${body.id}.` });
      change.status = body.done === false ? "failed" : "done";
      change.summary = String(body.summary ?? "").slice(0, 300);
      return send(200, { ok: true });
    }
    if (req.method === "POST" && url.pathname === "/agent/hello") { agentSeen = Date.now(); return send(200, { ok: true }); }
    return send(404, { error: "Not found." });
  });
  return server;
}

/** Starts the bridge, or uses the one another agent already started. */
export async function ensureBridge(port: number, panel: string): Promise<http.Server | null> {
  const alive = async () => { try { return (await (await fetch(`http://127.0.0.1:${port}/status`)).json()).bluekit === true; } catch { return false; } };
  if (await alive()) return null;
  const server = createBridge(panel);
  return new Promise((resolve, reject) => {
    server.once("error", async (error: NodeJS.ErrnoException) => (error.code === "EADDRINUSE" && (await alive()) ? resolve(null) : reject(new Error(`Port ${port} is taken by something else. Set BLUEKIT_PORT to another number.`))));
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

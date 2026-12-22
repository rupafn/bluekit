import http from "node:http";
import { readFileSync } from "node:fs";
import { components, kinds } from "./catalog.mjs";
import { PROPERTIES, checkLine } from "./styles.mjs";
import { cleanChange } from "./brief.mjs";

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|[\w-]+\.localhost)$/;
const isLocal = (url) => { try { return LOCAL.test(new URL(url).hostname); } catch { return false; } };

export function overlayScript() {
  const data = {
    components: components.map(({ id, name, kind, note, className, css, html }) => ({ id, name, kind, note, className, css, html })),
    kinds: Object.fromEntries(Object.entries(kinds).map(([id, k]) => [id, { label: `${k.title}s` }])),
    properties: PROPERTIES,
  };
  return `(() => {\nconst DATA = ${JSON.stringify(data)};\nconst PROPERTIES = DATA.properties;\n${checkLine.toString()}\n${readFileSync(new URL("./overlay.js", import.meta.url), "utf8")}\n})();\n`;
}

/** Joins the app in the browser to the agent. It only listens on this computer,
 *  and only answers pages that are served from this computer. */
export function createBridge() {
  const changes = [];
  const waiting = new Set();
  let nextId = 1;
  let agentSeen = 0;

  const publicList = () => changes.map(({ id, status, summary, component, target }) => ({ id, status, summary, component, text: target.text, tag: target.tag }));

  const server = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    const host = `http://${req.headers.host}`;
    const send = (code, body, type = "application/json") => {
      res.writeHead(code, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store", ...(origin && isLocal(origin) ? { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", vary: "origin" } : {}) });
      res.end(typeof body === "string" ? body : JSON.stringify(body));
    };
    if (!isLocal(host) || (origin && !isLocal(origin))) return send(403, { error: "UIWise only works with apps on this computer." });
    if (req.method === "OPTIONS") return send(204, "");

    const url = new URL(req.url, host);
    let body = {};
    if (req.method === "POST") {
      if (!/^application\/json/.test(req.headers["content-type"] ?? "")) return send(415, { error: "Send JSON." });
      let raw = "";
      for await (const chunk of req) { raw += chunk; if (raw.length > 200_000) return send(413, { error: "That is too much at once." }); }
      try { body = JSON.parse(raw || "{}"); } catch { return send(400, { error: "That isn't valid JSON." }); }
    }

    if (req.method === "GET" && url.pathname === "/uiwise.js") return send(200, overlayScript(), "text/javascript");
    if (req.method === "GET" && url.pathname === "/status") return send(200, { uiwise: true, agent: Date.now() - agentSeen < 90_000, listening: waiting.size > 0, changes: publicList() });

    if (req.method === "POST" && url.pathname === "/changes") {
      try {
        const added = (Array.isArray(body.changes) ? body.changes : []).slice(0, 30).map(cleanChange).map((change) => ({ ...change, id: nextId++, status: "waiting", summary: "" }));
        changes.push(...added);
        for (const wake of waiting) wake();
        return send(200, { ids: added.map((c) => c.id) });
      } catch (error) { return send(400, { error: error.message }); }
    }

    // The rest is for the agent. Browsers always send an origin on these, so pages can't call them.
    if (origin) return send(403, { error: "Only the agent can do this." });
    if (req.method === "POST" && url.pathname === "/agent/take") {
      agentSeen = Date.now();
      const ready = () => changes.filter((c) => c.status === "waiting");
      const wait = Math.min(Number(body.wait) || 0, 50) * 1000;
      if (!ready().length && wait) {
        await new Promise((resolve) => {
          const done = () => { waiting.delete(done); clearTimeout(timer); resolve(); };
          const timer = setTimeout(done, wait);
          waiting.add(done);
          res.on("close", done);
        });
      }
      agentSeen = Date.now();
      if (res.destroyed) return;
      const taken = ready();
      for (const change of taken) change.status = "working";
      return send(200, { changes: taken });
    }
    if (req.method === "POST" && url.pathname === "/agent/finish") {
      agentSeen = Date.now();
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
export async function ensureBridge(port) {
  const alive = async () => { try { return (await (await fetch(`http://127.0.0.1:${port}/status`)).json()).uiwise === true; } catch { return false; } };
  if (await alive()) return null;
  const server = createBridge();
  return new Promise((resolve, reject) => {
    server.once("error", async (error) => (error.code === "EADDRINUSE" && (await alive()) ? resolve(null) : reject(new Error(`Port ${port} is taken by something else. Set UIWISE_PORT to another number.`))));
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

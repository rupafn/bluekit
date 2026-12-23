import { applyParts, parts } from "../../../registry/parts.ts";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import assert from "node:assert/strict";
import { components, kinds } from "../src/catalog.ts";
import { brief, cleanChange, filesFor } from "../src/brief.ts";
import { createBridge } from "../src/bridge.ts";

test("every component has balanced CSS and one main rule", () => {
  for (const c of components) {
    assert.equal(c.css.split("{").length, c.css.split("}").length, c.id);
    assert.equal(c.css.match(new RegExp(`^\\.${c.className} \\{`, "gm"))?.length, 1, c.id);
    assert.ok(kinds[c.kind], c.id);
    assert.doesNotMatch(c.css, /\bInter\b|border-left:/);
  }
  assert.equal(new Set(components.map((c) => c.id)).size, components.length);
});
test("every part in the panel can be changed", () => {
  assert.deepEqual(components.filter((c) => !(c.id in parts)).map((c) => c.id), []);
  for (const [id, names] of Object.entries(parts)) {
    const css = components.find((c) => c.id === id)?.css ?? "";
    for (const [name, part] of Object.entries(names)) {
      const changed = applyParts(css, id, { [name]: { "font-size": "13.5px" } });
      for (const selector of [part].flat()) {
        const at = `\n${changed}`.indexOf(`\n${selector} {\n`);
        assert.ok(at >= 0, `${id}: ${name}`);
        assert.ok(changed.slice(at, changed.indexOf("\n}", at)).includes("font-size: 13.5px;"), `${id}: ${name}`);
        // The names in the selector have to be real.
        for (const [, used] of selector.matchAll(/\.(bk-[\w-]+)/g)) assert.ok(components.find((c) => c.id === id)?.tsx.includes(used), `${id}: ${used}`);
      }
    }
  }
  assert.equal(applyParts("a", "card", { toString: { color: "red" } }), "a");
});
test("edits go into the component's own rule", () => {
  const [css] = filesFor("solid-button", { "background-color": "#0A014F", "margin-left": "10px" });
  assert.match(css.content, /^\.bk-solid-button \{[^}]*background-color: #0A014F;[^}]*margin-left: 10px;\n\}/);
});
test("bad edits and empty changes are refused", () => {
  assert.throws(() => cleanChange({ styles: { color: "red; } body {" } }));
  assert.throws(() => cleanChange({ styles: { "font-size": "20" } }));
  assert.throws(() => cleanChange({ component: "nope" }));
  assert.throws(() => cleanChange({ component: "table" }), "the panel can only swap in kinds that have markup");
  assert.throws(() => cleanChange({ styles: {} }));
  assert.match(brief(cleanChange({ target: { tag: "button" }, component: "key-button" })), /KeyButton/);
});
test("other websites can't reach the bridge, and pages can't act as the agent", async () => {
  const server = createBridge("");
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const post = (path: string, body: object, origin?: string) => fetch(base + path, { method: "POST", headers: { "content-type": "application/json", ...(origin ? { origin } : {}) }, body: JSON.stringify(body) });
  const changes = [{ target: { tag: "button" }, styles: { color: "#FFFFFF" } }];
  assert.equal((await post("/changes", { changes }, "https://evil.test")).status, 403);
  assert.equal((await post("/changes", { changes }, "http://localhost.evil.test")).status, 403);
  assert.equal((await post("/agent/take", {}, "http://localhost:3000")).status, 403);
  const waiting = post("/agent/take", { wait: 5 });
  await new Promise((r) => setTimeout(r, 100));
  assert.equal((await post("/changes", { changes }, "http://localhost:3000")).status, 200);
  const taken = await (await waiting).json();
  assert.equal(taken.changes.length, 1);
  assert.equal((await post("/agent/finish", { id: 1, summary: "x" })).status, 200);
  assert.equal((await (await fetch(base + "/status")).json()).changes[0].status, "done");
  server.close();
});
test("moving a button's text also moves its flex content", () => {
  const [css] = filesFor("solid-button", { "text-align": "left", width: "240px" });
  assert.match(css.content, /^\.bk-solid-button \{[^}]*justify-content: flex-start;[^}]*text-align: left;/);
  assert.equal(css.content.match(/^\.bk-solid-button \{[^}]*/)?.[0].match(/justify-content/g)?.length, 1);
  assert.doesNotMatch(filesFor("note-alert", { "text-align": "right" })[0].content.match(/^[^}]*/)![0], /justify-content/);
  assert.throws(() => filesFor("solid-button", { "text-align": "middle" }));
});
test("every component has a JavaScript version without types", () => {
  for (const c of components) {
    const [, file] = filesFor(c.id, {}, "js");
    assert.match(file.path, /\.jsx$/);
    assert.doesNotMatch(file.content, /\binterface\b|^(export )?type |import type|: (string|ReactNode|Props)\b[,;)]|use(State|Ref)</m, c.id);
    assert.match(file.content, /export function \w+\(/);
  }
});
test("watching: shown between waits, and a stopped agent never swallows a change", async () => {
  const server = createBridge(""); await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`, change = { changes: [{ url: "http://localhost:3000/", target: { tag: "button", text: "Go", selector: "button" }, styles: { color: "red" } }] };
  const post = (path: string, body: object, signal?: AbortSignal) => fetch(at + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal }).then((r) => r.json());
  const status = () => fetch(`${at}/status`).then((r) => r.json()), soon = () => new Promise((r) => setTimeout(r, 80));
  try {
    assert.equal((await status()).listening, false);
    await post("/agent/take", {}); assert.equal((await status()).listening, false); // Asking once isn't watching.
    const stop = new AbortController(), wait = post("/agent/take", { wait: 5 }, stop.signal).catch(() => "stopped"); await soon(); assert.equal((await status()).listening, true);
    stop.abort(); assert.equal(await wait, "stopped"); await soon(); assert.equal((await status()).listening, false);
    const { ids } = await post("/changes", change); assert.equal((await status()).changes[0].status, "waiting"); // Still there for the next time.
    const { changes } = await post("/agent/take", { wait: 5 }); assert.equal(changes[0].id, ids[0]); assert.equal((await status()).listening, true); // While it edits.
    await post("/agent/finish", { id: ids[0], summary: "x" }); assert.equal((await status()).listening, true);
  } finally { server.close(); server.closeAllConnections(); }
});

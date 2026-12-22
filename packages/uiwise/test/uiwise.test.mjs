import { test } from "node:test";
import assert from "node:assert/strict";
import { components, kinds } from "../src/catalog.mjs";
import { brief, cleanChange, filesFor } from "../src/brief.mjs";
import { createBridge } from "../src/bridge.mjs";

test("every component has balanced CSS and one main rule", () => {
  for (const c of components) {
    assert.equal(c.css.split("{").length, c.css.split("}").length, c.id);
    assert.equal(c.css.match(new RegExp(`^\\.${c.className} \\{`, "gm")).length, 1, c.id);
    assert.ok(kinds[c.kind], c.id);
    assert.doesNotMatch(c.css, /\bInter\b|border-left:/);
  }
  assert.equal(new Set(components.map((c) => c.id)).size, components.length);
});
test("edits go into the component's own rule", () => {
  const [css] = filesFor("solid-button", { "background-color": "#0A014F", "margin-left": "10px" });
  assert.match(css.content, /^\.uw-solid-button \{[^}]*background-color: #0A014F;[^}]*margin-left: 10px;\n\}/);
});
test("bad edits and empty changes are refused", () => {
  assert.throws(() => cleanChange({ styles: { color: "red; } body {" } }));
  assert.throws(() => cleanChange({ styles: { "font-size": "20" } }));
  assert.throws(() => cleanChange({ component: "nope" }));
  assert.throws(() => cleanChange({ styles: {} }));
  assert.match(brief(cleanChange({ target: { tag: "button" }, component: "key-button" })), /KeyButton/);
});
test("other websites can't reach the bridge, and pages can't act as the agent", async () => {
  const server = createBridge();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, origin) => fetch(base + path, { method: "POST", headers: { "content-type": "application/json", ...(origin ? { origin } : {}) }, body: JSON.stringify(body) });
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
  assert.match(css.content, /^\.uw-solid-button \{[^}]*justify-content: flex-start;[^}]*text-align: left;/);
  assert.equal(css.content.match(/^\.uw-solid-button \{[^}]*/)[0].match(/justify-content/g).length, 1);
  assert.doesNotMatch(filesFor("note-alert", { "text-align": "right" })[0].content.match(/^[^}]*/)[0], /justify-content/);
  assert.throws(() => filesFor("solid-button", { "text-align": "middle" }));
});

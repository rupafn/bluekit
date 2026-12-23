import { test } from "node:test";
import assert from "node:assert/strict";
import { components } from "../src/catalog.ts";

/** BlueKit's own rules for its components, from .claude/skills/bluekit-design/SKILL.md. Animations are left out, because some are made of light and blur. */
const PHOTO = ["fan-carousel", "strip-carousel"], CONTROL = ["progress", "slider"], CORNERS = new Set(["0", "2px", "3px", "4px", "6px", "10px", "50%", "inherit"]);

test("components follow the design rules", () => {
  const wrong: string[] = [];
  for (const { id, css } of components) {
    const say = (what: string) => wrong.push(`${id}: ${what}`);
    if (/backdrop-filter/.test(css)) say("glass");
    if (/gradient\(/.test(css) && ![...PHOTO, ...CONTROL].includes(id)) say("a gradient");
    if (/border-(left|inline-start)(-width)?: *[2-9]/.test(css)) say("a thick border on one side");
    if (/text-transform: *uppercase/.test(css)) say("all capitals");
    for (const [, value] of css.matchAll(/border-radius: ([^;]+);/g)) for (const size of value.split(/[ /]+/)) if (!CORNERS.has(size) && !(id === "switch" && size === "999px")) say(`a corner of ${size}`);
    for (const [, value] of css.matchAll(/box-shadow: ([^;]+);/g)) if (/(?:^|, )(?:inset )?0 0 0 [2-9]px #[0-9A-F]{6}[0-9A-F]{2}\b/.test(value)) say("a soft glow");
  }
  assert.deepEqual(wrong, []);
});

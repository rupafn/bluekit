// Writes the colour collections at the end of registry/blocks/bloom-block.css, from packages/bluekit/src/intelligence/bloom/palettes.ts.
import { readFileSync, writeFileSync } from "node:fs";
import { paletteCss, palettes } from "../packages/bluekit/src/intelligence/bloom/palettes.ts";

const FILE = "registry/blocks/bloom-block.css", MARK = "/* ---------- The eight colour collections.", css = readFileSync(FILE, "utf8"), at = css.indexOf("\n", css.indexOf(MARK));
writeFileSync(FILE, `${css.slice(0, at)}\n${palettes.map(paletteCss).join("\n\n")}\n`);

import { readFileSync } from "node:fs";

/** library.json is made from the registry folder by scripts/build-library.mjs. */
const library = JSON.parse(readFileSync(new URL("./library.json", import.meta.url), "utf8"));
export const { components, kinds } = library;
export const find = (id) => components.find((c) => c.id === id);
export const componentName = (c) => c.id.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());

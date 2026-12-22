// Turns registry/ into packages/uiwise/src/library.json, which the website, the
// install links, the MCP server and the in-app panel all read.
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const out = "node_modules/.cache/uiwise-library.mjs";
await build({
  stdin: { contents: `export { items } from "./registry/index"; export { kinds } from "./registry/kinds"; export { renderToStaticMarkup } from "react-dom/server";`, resolveDir: process.cwd() },
  bundle: true, platform: "node", format: "esm", outfile: out, jsx: "automatic", loader: { ".css": "empty" }, logLevel: "error",
  banner: { js: `import { createRequire } from "node:module"; const require = createRequire(import.meta.url);` },
});
const { items, kinds, renderToStaticMarkup } = await import(pathToFileURL(out).href);
const read = (id, type) => readFileSync(`registry/${id}/${id}.${type}`, "utf8");
const library = {
  kinds: Object.fromEntries(Object.entries(kinds).map(([id, k]) => [id, { title: k.title, advice: k.advice }])),
  components: items.map(({ id, name, kind, note, sample, render, usage }) => ({
    id, name, kind, note, className: `uw-${id}`, css: read(id, "css"), tsx: read(id, "tsx"), usage: usage(sample),
    html: renderToStaticMarkup(render({ ...sample, label: "{{label}}", body: sample.body && "{{body}}" })),
  })),
};
writeFileSync("packages/uiwise/src/library.json", JSON.stringify(library, null, 2) + "\n");
console.log(`${library.components.length} components`);

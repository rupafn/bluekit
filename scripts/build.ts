// 1. Turns registry/ and skills/ into packages/bluekit/src/library.json, which the website,
//    the install links, the MCP server and the in-app panel all read.
// 2. Compiles the MCP server and the panel into packages/bluekit/bin/bluekit.mjs.
import { build, type Plugin } from "esbuild";
import prettier from "prettier";
import { transform } from "sucrase";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { KindId } from "../registry/kinds.ts";
import type { Library, LibraryComponent, PanelData } from "../packages/bluekit/src/types.ts";

type Registry = typeof import("../registry/index") & typeof import("../registry/kinds") & { renderToStaticMarkup: typeof import("react-dom/server").renderToStaticMarkup };

const PACKAGE = "packages/bluekit";
const CACHE = "node_modules/.cache/bluekit-registry.mjs";
mkdirSync("node_modules/.cache", { recursive: true });

await build({
  stdin: { contents: `export { items } from "./registry/index"; export { kinds, groups, isSwap, swapKinds } from "./registry/kinds"; export { renderToStaticMarkup } from "react-dom/server";`, resolveDir: process.cwd() },
  bundle: true, platform: "node", format: "esm", outfile: CACHE, jsx: "automatic", loader: { ".css": "empty" }, logLevel: "error",
  banner: { js: `import { createRequire } from "node:module"; const require = createRequire(import.meta.url);` },
});
const { items, kinds, groups, isSwap, swapKinds, renderToStaticMarkup }: Registry = await import(pathToFileURL(CACHE).href);

const read = (kind: KindId, id: string, type: "css" | "tsx") => readFileSync(`registry/components/${kinds[kind].folder}/${id}/${id}.${type}`, "utf8");

/** The same component without types, for projects that use JavaScript. */
async function toJavaScript(tsx: string) {
  const { code } = transform(tsx, { transforms: ["typescript", "jsx"], jsxRuntime: "preserve", disableESTransforms: true });
  return prettier.format(code, { parser: "babel", printWidth: 140 });
}
const components: LibraryComponent[] = await Promise.all(items.map(async ({ id, name, kind, note, sample, render, usage }) => ({
  id, name, kind, note, className: `bk-${id}`, css: read(kind, id, "css"), tsx: read(kind, id, "tsx"), jsx: await toJavaScript(read(kind, id, "tsx")), usage: usage(sample),
  html: !isSwap(kind) ? "" : renderToStaticMarkup(render({ ...sample, label: "{{label}}", body: sample.body && "{{body}}", id: kind === "input" ? "{{id}}" : undefined })),
})));
for (const c of components) {
  const client = c.tsx.startsWith('"use client"');
  if (!isSwap(c.kind as KindId) && client !== kinds[c.kind as KindId].performance[0].startsWith("Runs")) throw new Error(`${c.id}: client in registry/general.ts doesn't match the file.`);
}
const library: Library = {
  kinds: Object.fromEntries(Object.entries(kinds).map(([id, k]) => [id, { title: k.title, group: groups[k.group].title, about: k.about, advice: k.ai.join(" ") }])) as Library["kinds"],
  components,
  skills: ["SKILL.md", ...readdirSync("skills/bluekit/references").sort().map((file) => `references/${file}`)]
    .map((path) => ({ path, content: readFileSync(`skills/bluekit/${path}`, "utf8") })),
};
writeFileSync(`${PACKAGE}/src/library.json`, JSON.stringify(library, null, 2) + "\n");

const data: PanelData = {
  components: components.filter((c) => c.html).map(({ id, name, kind, note, className, css, html }) => ({ id, name, kind: kind as PanelData["components"][number]["kind"], note, className, css, html })),
  kinds: Object.fromEntries(Object.entries(swapKinds).map(([id, k]) => [id, { label: `${k.title}s` }])) as PanelData["kinds"],
};
const panel = await build({
  entryPoints: [`${PACKAGE}/src/panel.ts`], bundle: true, write: false, format: "iife", target: "es2022", logLevel: "error",
  define: { DATA: JSON.stringify(data) },
});
const virtualPanel: Plugin = {
  name: "virtual-panel",
  setup(b) {
    b.onResolve({ filter: /^virtual:panel$/ }, () => ({ path: "panel", namespace: "virtual" }));
    b.onLoad({ filter: /.*/, namespace: "virtual" }, () => ({ contents: panel.outputFiles[0].text, loader: "text" }));
  },
};
await build({
  entryPoints: [`${PACKAGE}/src/cli.ts`], outfile: `${PACKAGE}/bin/bluekit.mjs`,
  bundle: true, packages: "external", platform: "node", format: "esm", target: "node20", logLevel: "error",
  plugins: [virtualPanel],
});
console.log(`Built ${components.length} components, the skills, the panel and the MCP server.`);

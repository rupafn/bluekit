// 1. Turns registry/ and skills/ into packages/bluekit/src/library.json, which the website,
//    the install links, the MCP server and the in-app panel all read.
// 2. Compiles the MCP server and the panel into packages/bluekit/dist, which is what goes on npm.
import { build, type Plugin } from "esbuild";
import prettier from "prettier";
import { transform } from "sucrase";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { KindId } from "../registry/kinds.ts";
import { BLOCKS, BLOOM, buildMotion, MOTION } from "./motion.ts";
import type { Library, LibraryComponent, PanelData } from "../packages/bluekit/src/types.ts";

type Registry = typeof import("../registry/index") & typeof import("../registry/kinds") & typeof import("../registry/design") & typeof import("../registry/motion") & typeof import("../registry/bloom") & typeof import("../registry/blocks") & typeof import("../packages/bluekit/src/intelligence/design/principles") & { renderToStaticMarkup: typeof import("react-dom/server").renderToStaticMarkup };

const PACKAGE = "packages/bluekit";
const CACHE = "node_modules/.cache/bluekit-registry.mjs";
mkdirSync("node_modules/.cache", { recursive: true });

// The names come first, because the examples below use them.
const NAMES = "node_modules/.cache/bluekit-names.mjs";
await build({ entryPoints: ["registry/kinds.ts"], bundle: true, platform: "node", format: "esm", outfile: NAMES, logLevel: "error" });
const words: typeof import("../registry/kinds") = await import(pathToFileURL(NAMES).href);
writeFileSync("registry/names.json", JSON.stringify(Object.fromEntries(Object.entries(words.kinds).map(([id, { title, one, group }]) => [id, { title, one, group }])), null, 1) + "\n");

await build({
  stdin: { contents: `export { items } from "./registry/index"; export { kinds, groups, isSwap, swapKinds } from "./registry/kinds"; export { design } from "./registry/design"; export { motion, motionCategories } from "./registry/motion"; export { bloom, bloomCategories } from "./registry/bloom"; export { blocks, blockCategories } from "./registry/blocks"; export { principles, principleById } from "./packages/bluekit/src/intelligence/design/principles"; export { renderToStaticMarkup } from "react-dom/server";`, resolveDir: process.cwd() },
  bundle: true, platform: "node", format: "esm", outfile: CACHE, jsx: "automatic", loader: { ".css": "empty" }, logLevel: "error",
  banner: { js: `import { createRequire } from "node:module"; const require = createRequire(import.meta.url);` },
});
const { items, kinds, groups, isSwap, swapKinds, design, motion, motionCategories, bloom, bloomCategories, blocks, blockCategories, principles, principleById, renderToStaticMarkup }: Registry = await import(pathToFileURL(CACHE).href);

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
/** Stops the build if the design data points at something that isn't there. */
for (const [id, d] of Object.entries(design)) {
  const bad = [...d.principles.filter((p) => !principleById(p)), ...[...d.alternatives, ...d.pairs].filter((other) => !(other in kinds) || other === id)];
  if (bad.length) throw new Error(`registry/design.ts, ${id}: there is no ${bad.join(", ")}.`);
}
for (const id of Object.keys(kinds)) if (!(id in design)) throw new Error(`registry/design.ts has nothing for ${id}.`);
for (const p of principles) for (const c of p.components) if (!(c in kinds)) throw new Error(`${p.id} names a component that isn't there: ${c}.`);
const library: Library = {
  kinds: Object.fromEntries(Object.entries(kinds).map(([id, k]) => [id, { title: k.title, group: groups[k.group].title, about: k.about, advice: k.ai.join(" "),
    useCases: k.when, avoid: k.whenNot, accessibility: k.access, responsive: k.responsive, keyboard: k.keyboard,
    variants: items.filter((item) => item.kind === id).map((item) => item.id), client: components.some((c) => c.kind === id && c.tsx.startsWith('"use client"')), ...design[id as KindId] }])) as Library["kinds"],
  components,
  skills: ["SKILL.md", ...readdirSync("skills/bluekit/references").sort().map((file) => `references/${file}`)]
    .map((path) => ({ path, content: readFileSync(`skills/bluekit/${path}`, "utf8") })),
};
writeFileSync(`${PACKAGE}/src/library.json`, JSON.stringify(library, null, 2) + "\n");

// What the components are, without their source. Pages and design advice only need this.
const { components: _, skills: __, ...rest } = library;
writeFileSync(`${PACKAGE}/src/library-index.json`, JSON.stringify({ ...rest, components: components.map(({ id, name, kind, note }) => ({ id, name, kind, note })) }) + "\n");

/** The small pictures of components on the Components page. Plain markup, so the page doesn't have to load every component to show them. */
const previews = Object.fromEntries(Object.keys(kinds).map((id) => {
  const { sample, render, still, width } = items.find((i) => i.kind === id)!;
  const html = renderToStaticMarkup((still ?? render)(sample), { identifierPrefix: `${id}-` });
  return [id, { width, html: html.replaceAll("<img ", '<img loading="lazy" decoding="async" ').replaceAll('"/examples/', '"/examples/small/') }];
}));
writeFileSync("registry/previews.json", JSON.stringify(previews, null, 1) + "\n");
const markup = Object.values(previews).map((p) => p.html).join("");
const styled = items.filter(({ id }) => new RegExp(`bk-${id}(?![a-z])`).test(markup)).map(({ id, kind }) => `import "./components/${kinds[kind].folder}/${id}/${id}.css";`);
writeFileSync("registry/preview-styles.ts", `// Made by scripts/build.ts. The CSS of the examples on the Components page.\n${styled.join("\n")}\n`);

const moving = await buildMotion(MOTION, motion, motionCategories, toJavaScript);
const blooming = await buildMotion(BLOOM, bloom, bloomCategories, toJavaScript, moving.shared);
for (const b of blocks) {
  const bad = [...b.principles.filter((p) => !principleById(p.id)).map((p) => p.id), ...b.alternatives.map((a) => a.id).filter((id) => !(id in kinds) && !blocks.some((x) => x.id === id)), ...[b, ...motion, ...bloom, ...components].filter((x) => x !== b && x.id === b.id).map(() => "id of its own")];
  if (bad.length) throw new Error(`registry/blocks.ts, ${b.id}: there is no ${bad.join(", ")}.`);
}
const blocky = await buildMotion(BLOCKS, blocks, blockCategories, toJavaScript, { ...moving.shared, ...blooming.shared }, [...components, ...blooming.items], Object.keys(kinds));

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
// Everything the program needs goes into one file: its libraries, the components, the design knowledge and the panel.
// So it never looks for a file next to it, and npx has nothing else to download.
const { name, version, engines } = JSON.parse(readFileSync(`${PACKAGE}/package.json`, "utf8"));
rmSync(`${PACKAGE}/dist`, { recursive: true, force: true });
const { metafile } = await build({
  entryPoints: [`${PACKAGE}/src/cli.ts`], outfile: `${PACKAGE}/dist/cli.mjs`,
  bundle: true, platform: "node", format: "esm", target: "node22", logLevel: "error", metafile: true, legalComments: "none", charset: "utf8",
  define: { __NAME__: JSON.stringify(name), __VERSION__: JSON.stringify(version), __NODE__: JSON.stringify(engines.node) },
  // The other build of this library loads its parts in a way that can't go into one file.
  alias: { "jsonc-parser": "jsonc-parser/lib/esm/main.js" },
  // Component source is kept as plain strings, so an import written inside one never looks like an import of the program.
  supported: { "template-literal": false },
  // Some of the libraries still use require.
  banner: { js: `import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);` },
  plugins: [virtualPanel],
});
// Their licences ask to be passed on with the code.
const used = [...new Set(Object.keys(metafile.inputs).flatMap((path) => path.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/) ?? []))].sort();
writeFileSync(`${PACKAGE}/dist/THIRD_PARTY_LICENSES.txt`, `This program includes these libraries.\n\n${used.map((folder) => {
  const about = JSON.parse(readFileSync(`${folder}/package.json`, "utf8")), file = readdirSync(folder).find((f) => /^licen[cs]e/i.test(f));
  if (!file) throw new Error(`${about.name} has no licence file.`);
  return `${"-".repeat(60)}\n${about.name} ${about.version} (${about.license})\n\n${readFileSync(`${folder}/${file}`, "utf8").trim()}\n`;
}).join("\n")}`);
console.log(`Built ${components.length} components, ${moving.items.length} animations, ${blooming.items.length} Bloom components, ${blocky.items.length} blocks, the skills, the panel and the MCP server.`);

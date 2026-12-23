import { createHash } from "node:crypto";
import { HOME } from "@/components/config";
import library from "@/packages/bluekit/src/library.json";
import { blockFiles, blocks } from "@/packages/bluekit/src/blocks.ts";
import { bloom, bloomOwn, sharedFiles } from "@/packages/bluekit/src/bloom.ts";
import { motion } from "@/packages/bluekit/src/motion.ts";
import type { MotionItem } from "@/packages/bluekit/src/types.ts";
import { applyStyles, checkLine } from "@/packages/bluekit/src/styles.ts";
import { applyParts, partsOf, type PartStyles } from "@/registry/parts";
import { kinds, type KindId } from "@/registry/kinds";

const describe = (c: (typeof library.components)[number]) => ({
  name: c.id, type: "registry:component", title: c.name === kinds[c.kind as KindId].title ? c.name : `${c.name} ${kinds[c.kind as KindId].title.toLowerCase()}`, description: c.note,
});
/** shadcn only turns TypeScript into JavaScript for files marked registry:component. */
const files = ({ id, kind }: { id: string; kind: string }) => ["css", "tsx"].map((ext) => ({
  path: `registry/components/${kinds[kind as KindId].folder}/${id}/${id}.${ext}`, type: ext === "tsx" ? "registry:component" : "registry:file", target: `components/bluekit/${id}.${ext}`,
}));

/** An animation or a Bloom component, with the small files it shares. */
const motionItem = (m: MotionItem, content: boolean) => ({
  name: m.id, type: "registry:component", title: m.type === "bloom" ? `Bloom ${m.title.replace(/^Bloom /, "")}` : `${m.title} animation`, description: m.about, categories: [m.type, m.category], meta: { ...(m.aesthetics ? { aesthetics: m.aesthetics } : {}), performance: m.performance, rendering: m.rendering, triggers: m.triggers },
  files: [
    ...m.shared.map((s) => ({ path: `registry/${s in bloomOwn ? "bloom" : "motion"}/${s}.tsx`, type: "registry:component", target: `components/bluekit/${s}.tsx`, ...(content ? { content: sharedFiles[s].tsx } : {}) })),
    { path: m.source.replace(/tsx$/, "css"), type: "registry:file", target: `components/bluekit/${m.id}.css`, ...(content ? { content: m.css } : {}) },
    { path: m.source, type: "registry:component", target: `components/bluekit/${m.id}.tsx`, ...(content ? { content: m.tsx } : {}) },
  ],
  ...(content ? { docs: m.usage } : {}),
});

/** A block, with the components it's built from. Everything comes in one answer, so nothing else has to be fetched. */
const blockItem = (b: MotionItem, content: boolean) => ({
  name: b.id, type: "registry:component", title: b.title, description: b.about, categories: ["block", b.category], meta: { components: b.components, version: b.version, tier: b.tier },
  files: blockFiles(b).map((f) => ({ path: f.from, type: f.path.endsWith(".css") ? "registry:file" : "registry:component", target: f.path, ...(content ? { content: f.content } : {}) })),
  ...(content ? { docs: b.usage } : {}),
});

/** Where each agent looks for skills. ~/ is the top of the project in shadcn. */
const SKILL_FOLDERS: Record<string, string> = { "bluekit-skills": ".claude/skills", "bluekit-skills-codex": ".agents/skills", "bluekit-skills-grok": ".grok/skills" };
const skillItem = (name: string, content: boolean) => ({
  name, type: "registry:item", title: "BlueKit skills", description: `Design rules for your coding agent, in ${SKILL_FOLDERS[name]}/bluekit.`,
  files: library.skills.map((s) => ({ path: `skills/bluekit/${s.path}`, type: "registry:file", target: `~/${SKILL_FOLDERS[name]}/bluekit/${s.path}`, ...(content ? { content: s.content } : {}) })),
});

/** Everything here is public and the same for everyone, so the CDN can answer most installs. The address includes any styles, so two versions never mix.
 *  Paid components must not use this. They'd need "private, no-store". */
function publicJson(request: Request, body: object) {
  const text = JSON.stringify(body), etag = `"${createHash("sha256").update(text).digest("base64url").slice(0, 22)}"`;
  const headers = { "cache-control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=600", etag };
  // Behind a compressing server the tag comes back as W/"…".
  if (request.headers.get("if-none-match")?.split(",").some((tag) => tag.trim().replace(/^W\//, "") === etag)) return new Response(null, { status: 304, headers });
  return new Response(text, { headers: { ...headers, "content-type": "application/json" } });
}

/** /r/registry.json, /r/bluekit-skills.json, and /r/solid-button.json?styles={"border-radius":"12px"}, and
 *  /r/card.json?parts={"Title":{"font-size":"20px"}} */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (name === "registry.json")
    return publicJson(request, { $schema: "https://ui.shadcn.com/schema/registry.json", name: "bluekit", homepage: HOME, items: [...library.components.map((c) => ({ ...describe(c), files: files(c) })), ...[...motion, ...bloom].map((m) => motionItem(m, false)), ...blocks.map((b) => blockItem(b, false)), ...Object.keys(SKILL_FOLDERS).map((id) => skillItem(id, false))] });

  const skill = name.replace(/\.json$/, "");
  if (Object.hasOwn(SKILL_FOLDERS, skill)) return publicJson(request, { $schema: "https://ui.shadcn.com/schema/registry-item.json", ...skillItem(skill, true) });

  const block = blocks.find((b) => `${b.id}.json` === name);
  if (block) return publicJson(request, { $schema: "https://ui.shadcn.com/schema/registry-item.json", ...blockItem(block, true) });
  const moving = [...motion, ...bloom].find((m) => `${m.id}.json` === name);
  if (moving) return publicJson(request, { $schema: "https://ui.shadcn.com/schema/registry-item.json", ...motionItem(moving, true) });
  const component = library.components.find((c) => `${c.id}.json` === name);
  if (!component) return Response.json({ error: `There is no "${name}" here.` }, { status: 404 });
  let styles: Record<string, string> = {};
  let parts: PartStyles = {};
  try {
    styles = JSON.parse(new URL(request.url).searchParams.get("styles") ?? "{}");
    parts = JSON.parse(new URL(request.url).searchParams.get("parts") ?? "{}");
    for (const part of Object.keys(parts)) if (!Object.hasOwn(partsOf(component.id), part)) throw new Error(`There is no part called "${part}".`);
    for (const [property, value] of [styles, ...Object.values(parts)].flatMap((s) => Object.entries(s))) {
      const problem = checkLine(property, value);
      if (problem) throw new Error(problem);
    }
  } catch (error) {
    return Response.json({ error: error instanceof SyntaxError ? "styles and parts must be JSON." : (error as Error).message }, { status: 400 });
  }
  const [css, tsx] = files(component);
  return publicJson(request, {
    $schema: "https://ui.shadcn.com/schema/registry-item.json", ...describe(component),
    files: [{ ...css, content: applyParts(applyStyles(component.css, component.className, styles), component.id, parts) }, { ...tsx, content: component.tsx }],
    docs: component.usage,
  });
}

import json from "./blocks.json" with { type: "json" };
import { bloomOwn, findBloom, sharedFiles } from "./bloom.ts";
import { find } from "./catalog.ts";
import type { Language, MotionItem, MotionLibrary } from "./types.ts";

/** blocks.json is made from registry/blocks by scripts/build.ts, in the same way as motion.json. */
const library = json as unknown as MotionLibrary;
export const { items: blocks, categories: blockCategories, shared: blockOwn } = library;
/** Names that blocks had before. */
const RENAMED: Record<string, string> = { "floral-newsletter": "bloom-newsletter" };
export const findBlock = (id: string | null | undefined): MotionItem | undefined => { const plain = (id ?? "").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().trim().replace(/\s+/g, "-"); return blocks.find((b) => b.id === (RENAMED[plain] ?? plain) || b.title.toLowerCase().replace(/\s+/g, "-") === plain); };
export const blockShared: MotionLibrary["shared"] = { ...sharedFiles, ...blockOwn };

type File = { path: string; content: string; /** Where it is in the BlueKit repository. */ from: string; what: "shared" | "component" | "block" };
/** Every file a block needs: what blocks share, the components it's built from, then the block itself. */
export function blockFiles(item: MotionItem, language: Language = "ts"): File[] {
  const code = (c: { tsx: string; jsx: string }) => (language === "ts" ? c.tsx : c.jsx), at = (name: string, ext: string) => `components/bluekit/${name}.${ext}`;
  return [
    ...item.shared.flatMap((name) => { const s = blockShared[name]; return [...(s.css ? [{ path: at(name, "css"), content: s.css, from: `registry/${name in blockOwn ? "blocks" : "bloom"}/${name}.css`, what: "shared" as const }] : []), { path: at(name, `${language}x`), content: code(s), from: `registry/${name in blockOwn ? "blocks" : name in bloomOwn ? "bloom" : "motion"}/${name}.tsx`, what: "shared" as const }]; }),
    ...item.components!.flatMap((id) => { const piece = findBloom(id); if (piece) return [{ path: at(id, "css"), content: piece.css, from: piece.source.replace(/tsx$/, "css"), what: "component" as const }, { path: at(id, `${language}x`), content: code(piece), from: piece.source, what: "component" as const }]; const c = find(id)!; return [{ path: at(id, "css"), content: c.css, from: `registry/components/${id}.css`, what: "component" as const }, { path: at(id, `${language}x`), content: code(c), from: `registry/components/${id}.tsx`, what: "component" as const }]; }),
    { path: at(item.id, "css"), content: item.css, from: item.source.replace(/tsx$/, "css"), what: "block" },
    { path: at(item.id, `${language}x`), content: code(item), from: item.source, what: "block" },
  ];
}

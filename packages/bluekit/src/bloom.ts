import json from "./bloom.json" with { type: "json" };
import { findMotion, motionShared } from "./motion.ts";
import type { Language, MotionItem, MotionLibrary } from "./types.ts";

/** bloom.json is made from registry/bloom by scripts/build.ts, in the same way as motion.json. */
const library = json as unknown as MotionLibrary;
export const { items: bloom, categories: bloomCategories, shared: bloomOwn } = library;
export const findBloom = (id: string | null | undefined): MotionItem | undefined => { const plain = (id ?? "").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().trim().replace(/\s+/g, "-"); return bloom.find((b) => b.id === plain || b.title.toLowerCase().replace(/\s+/g, "-") === plain); };
/** Shared files of both collections. Bloom uses Motion's kit for time, sight and reduced motion. */
export const sharedFiles = { ...motionShared, ...bloomOwn };
/** An animation or a Bloom component. */
export const findPiece = (id: string | null | undefined) => findMotion(id) ?? findBloom(id);
/** Every file a piece needs, shared ones first. */
export const pieceFiles = (item: MotionItem, language: Language = "ts") => [
  ...item.shared.map((name) => ({ path: `components/bluekit/${name}.${language}x`, content: sharedFiles[name][language === "ts" ? "tsx" : "jsx"] })),
  { path: `components/bluekit/${item.id}.css`, content: item.css },
  { path: `components/bluekit/${item.id}.${language}x`, content: language === "ts" ? item.tsx : item.jsx },
];

import json from "./motion.json" with { type: "json" };
import type { Language, MotionItem, MotionLibrary } from "./types.ts";

/** motion.json is made from registry/motion by scripts/build.ts. */
const library = json as unknown as MotionLibrary;
export const { items: motion, categories: motionCategories, shared: motionShared } = library;
export const findMotion = (id: string | null | undefined): MotionItem | undefined => { const plain = (id ?? "").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase().trim().replace(/\s+/g, "-"); return motion.find((m) => m.id === plain); };
/** Every file an animation needs, shared ones first. */
export const motionFiles = (item: MotionItem, language: Language = "ts") => [
  ...item.shared.map((name) => ({ path: `components/bluekit/${name}.${language}x`, content: motionShared[name][language === "ts" ? "tsx" : "jsx"] })),
  { path: `components/bluekit/${item.id}.css`, content: item.css },
  { path: `components/bluekit/${item.id}.${language}x`, content: language === "ts" ? item.tsx : item.jsx },
];

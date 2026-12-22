import json from "./motion-index.json" with { type: "json" };
import type { MotionFact, MotionLibrary } from "./types.ts";

/** What each animation is, without its source. Lists, search and advice use this, so they stay small. The source is in motion.ts. */
const index = json as unknown as Pick<MotionLibrary, "categories"> & { items: MotionFact[] };
export const { items: motionFacts, categories: motionCategories } = index;

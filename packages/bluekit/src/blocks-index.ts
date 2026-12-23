import json from "./blocks-index.json" with { type: "json" };
import type { MotionFact, MotionLibrary } from "./types.ts";

/** What each block is, without its source. The source is in blocks.ts. */
const index = json as unknown as Pick<MotionLibrary, "categories"> & { items: MotionFact[] };
export const { items: blockFacts, categories: blockCategories } = index;

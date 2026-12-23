import json from "./bloom-index.json" with { type: "json" };
import type { MotionFact, MotionLibrary } from "./types.ts";

/** What each Bloom component is, without its source. The source is in bloom.ts. */
const index = json as unknown as Pick<MotionLibrary, "categories"> & { items: MotionFact[] };
export const { items: bloomFacts, categories: bloomCategories } = index;

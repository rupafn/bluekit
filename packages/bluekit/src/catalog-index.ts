import json from "./library-index.json" with { type: "json" };
import type { Library, LibraryComponent } from "./types.ts";

/** What each component is, without its source. Design advice and web pages use this, so they stay small. The source is in catalog.ts. */
const index = json as unknown as Pick<Library, "kinds"> & { components: Pick<LibraryComponent, "id" | "name" | "kind" | "note">[] };
export const { components, kinds } = index;

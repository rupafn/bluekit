import json from "./library.json" with { type: "json" };
import type { Library, LibraryComponent } from "./types.ts";

/** library.json is made from the registry folder by scripts/build.ts. */
const library = json as unknown as Library;
export const { components, kinds, skills } = library;
export const find = (id: string | null | undefined) => components.find((c) => c.id === id);
export const componentName = (c: Pick<LibraryComponent, "id">) => c.id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

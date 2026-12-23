// Every component, for the build and the tests. Pages import only the group they show, from groups/.
import { items as actions } from "./groups/actions";
import { general as display, moreGrids } from "./groups/display";
import { items as forms } from "./groups/forms";
import { carousels, general as navigation } from "./groups/navigation";
import { items as overlays } from "./groups/overlays";
import { items as swap } from "./groups/swap";
import type { Item } from "./item";

export type { Item, Tone, Words } from "./item";
export const items: Item[] = [...swap, ...actions, ...forms, ...display, ...navigation, ...overlays, ...carousels, ...moreGrids];

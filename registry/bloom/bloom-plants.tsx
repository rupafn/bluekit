"use client";

// All twelve plants in BlueKit Bloom, by name. They were drawn by hand in Procreate and traced, line by line, into paths. So they can draw themselves,
// from the foot of the stem up, in the order a pen would. To use only one or two, take them from their own files with Grown in bloom-plant.
import { Grown, type Drawing } from "./bloom-plant";
import { carnation } from "./plant-carnation";
import { chrysanthemum } from "./plant-chrysanthemum";
import { cosmos } from "./plant-cosmos";
import { daffodil } from "./plant-daffodil";
import { daisy } from "./plant-daisy";
import { gladiolus } from "./plant-gladiolus";
import { holly } from "./plant-holly";
import { lily } from "./plant-lily";
import { morningglory } from "./plant-morningglory";
import { rose } from "./plant-rose";
import { violet } from "./plant-violet";
import { waterlily } from "./plant-waterlily";

export type PlantKind = "cosmos" | "daisy" | "violet" | "rose" | "carnation" | "chrysanthemum" | "lily" | "daffodil" | "gladiolus" | "holly" | "morningglory" | "waterlily";
export type SprigKind = PlantKind;
export const DRAWINGS: Record<PlantKind, Drawing> = { cosmos, daisy, violet, rose, carnation, chrysanthemum, lily, daffodil, gladiolus, holly, morningglory, waterlily };

/** A plant from the first line to the flower. growth goes from 0 to 1. Put it in an svg, where it stands on 0,0. */
export function Plant({ kind = "cosmos", ...rest }: { kind?: PlantKind; growth?: number; /** Turns and leans it, so two of a kind don't match. */ seed?: number; height?: number; /** How thick the lines are. */ line?: number }) {
  return <Grown drawing={DRAWINGS[kind]} {...rest} />;
}
/** The same drawing, pressed: the name other parts of Bloom use for a plant that isn't growing. */
export function Sprig({ kind = "cosmos", seed = 1, height = 190, grow = 1, line }: { kind?: PlantKind; seed?: number; height?: number; grow?: number; line?: number }) {
  return <Plant kind={kind} seed={seed} height={height} growth={grow} line={line} />;
}

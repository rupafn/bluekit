"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clamp, ease, useActive, useFrame, useStill, type MotionProps } from "../../../motion/motion-kit";
import { DRAWINGS, Plant, type PlantKind } from "../../bloom-plants";
import { n, seeded, type BloomStyle } from "../../bloom-kit";
import "./growing-garden.css";

type Props = Omit<MotionProps, "disabled"> & {
  /** How far along it is, from 0 to 100. */
  value: number;
  /** What's growing it, such as Course progress. Screen readers hear it. */
  label: string;
  /** The plants to use. */
  species?: PlantKind[];
  /** How many plants there are. */
  plants?: number;
  /** Where they stand. */
  arrangement?: "border" | "meadow" | "rows";
  /** Whether they all grow together, or one after another. */
  order?: "together" | "in turn";
  /** Makes the plants taller towards one side. -1 is the left, 1 is the right, and 0 is level. */
  rise?: number;
  /** Colours for the flowers. They take turns. Leave it out to use --bloom-petal. */
  colors?: string[];
  /** Points where something is reached, from 0 to 100. A small marker stands at each. */
  milestones?: number[];
  /** Changes the planting. */
  seed?: number;
  /** Seconds to grow to a new value. */
  duration?: number;
};

export function GrowingGarden({ value, label, species = ["cosmos", "lily", "rose", "daisy", "violet", "carnation"], plants = 7, arrangement = "border", order = "in turn", rise = 0, colors, milestones = [], seed = 1, duration = 1.6, className = "", style, reducedMotion, paused }: Props) {
  const host = useRef<HTMLDivElement>(null), still = useStill({ reducedMotion }), active = useActive(host, !still) && !paused, goal = clamp(value, 0, 100);
  // It starts as bare soil for everyone, and grows when people can see it.
  const [shown, setShown] = useState(0), run = useRef({ from: 0, to: -1, clock: 0 }), now = still ? goal : shown;
  useEffect(() => { if (still) setShown(goal); }, [still, goal]);
  useFrame((_, step) => {
    const r = run.current; if (r.to !== goal) { r.from = shown; r.to = goal; r.clock = 0; }
    r.clock += step; const t = clamp(r.clock / Math.max(0.05, duration * (0.4 + Math.abs(r.to - r.from) / 100)));
    setShown(t >= 1 ? r.to : r.from + (r.to - r.from) * ease(t));
  }, active && shown !== goal);
  const beds = useMemo(() => {
    const rand = seeded(seed * 41 + 7), count = Math.max(1, Math.min(24, Math.round(plants))), rows = arrangement === "rows" ? 2 : 1;
    return Array.from({ length: count }, (_, i) => {
      const row = arrangement === "rows" ? i % 2 : 0, across = arrangement === "rows" ? Math.floor(i / rows) + (row ? 0.5 : 0) : i, of = arrangement === "rows" ? Math.ceil(count / rows) : count, even = ((across + 0.5) / of) * 600, back = arrangement === "meadow" ? rand() : arrangement === "border" ? (i % 3 === 1 ? 0.75 : 0.15) : 1 - row;
      return { x: n(Math.min(564, Math.max(36, even + (arrangement === "meadow" ? rand(-26, 26) : arrangement === "border" ? rand(-9, 9) : 0)))), y: n(206 - back * 22), size: (arrangement === "border" ? (i % 3 === 1 ? 1.08 : 0.8) : 1 - back * 0.22) * rand(0.93, 1.06), kind: species[(arrangement === "rows" ? row + across * 0 : i) % species.length] as PlantKind, color: colors?.[i % colors.length], late: count > 1 ? i / count : 0, back, seed: seed * 7 + i * 2 + (rand() > 0.5 ? 1 : 0) };
    }).map((bed) => { const size = bed.size * (1 + clamp(rise, -1, 1) * (bed.x / 600 - 0.5) * 1.3), room = DRAWINGS[bed.kind].wide * 0.3 * size * 0.62; return { ...bed, size, x: n(clamp(bed.x, room, 600 - room)) }; }).sort((a, b) => b.back - a.back);
  }, [plants, arrangement, seed, rise, species.join(), colors?.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const soil = useMemo(() => { const rand = seeded(seed + 60); return { grains: Array.from({ length: 70 }, () => [n(rand(4, 596)), n(rand(203, 234)), n(rand(0.8, 2.3))]), grass: Array.from({ length: 58 }, () => { const x = rand(2, 598), h = rand(5, 15), lean = rand(-5, 5); return `M${n(x)} ${n(rand(194, 206))}q${n(lean * 0.2)} ${n(-h * 0.6)} ${n(lean)} ${n(-h)}`; }).join("") }; }, [seed]);
  /** In turn, each plant has its own part of the way, and they overlap a little. */
  const growth = (late: number) => (order === "together" ? now / 100 : clamp((now / 100 - late * 0.72) / 0.28));
  const top = Array.from({ length: 51 }, (_, i) => `${i * 12} ${n(190 + Math.sin(i * 0.4 + seed) * 1.8 + Math.sin(i * 0.15) * 2.4)}`).join("L");
  return (
    <div ref={host} className={`bk-growing-garden ${className}`.trim()} style={style as BloomStyle} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(goal)}>
      <svg viewBox="0 0 600 236" aria-hidden="true">
        <path d={`M0 236V190L${top}V236Z`} className="bk-growing-garden-soil" />
        {soil.grains.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={n(r * 0.7)} fill={i % 3 ? "#000" : "#FFF"} fillOpacity={i % 3 ? 0.14 : 0.15} />)}
        <path d={soil.grass} className="bk-growing-garden-grass" />
        {beds.map((bed, i) => <g key={i} transform={`translate(${bed.x} ${bed.y}) scale(${bed.size.toFixed(3)})`} style={bed.color ? ({ "--bloom-petal": bed.color, "--bloom-petal-deep": `color-mix(in srgb, ${bed.color} 62%, #3A1230)` } as BloomStyle) : undefined}><Plant kind={bed.kind} seed={bed.seed} growth={growth(bed.late)} height={150} /></g>)}
        {milestones.map((at) => <g key={at} transform={`translate(${n(clamp(at, 2, 98) * 6)} 224)`} data-reached={now >= at || undefined} className="bk-growing-garden-sign"><path d="M0 6V-20" /><path d="M-11 -36H11Q12 -36 12 -35V-23Q12 -22 11 -22H-11Q-12 -22 -12 -23V-35Q-12 -36 -11 -36Z" /><text y="-25.4" textAnchor="middle">{at}</text></g>)}
      </svg>
    </div>
  );
}

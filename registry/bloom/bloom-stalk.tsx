"use client";

// A flower that grows the way one does: the stem climbs from the ground, leaves unfold where they join it, and petals open from the middle.
// The flower heads and the leaves are the hand drawings in bloom-flower. The stem is worked out here, so that it can bend and grow.
import { FlowerHead, Leaf, type FlowerKind } from "./bloom-flower";
import { n, seeded, type BloomStyle } from "./bloom-kit";

const STEM = "color-mix(in srgb, var(--bloom-ink, #292329) 34%, var(--bloom-stem, #51694F))";
const part = (now: number, from: number, long: number) => Math.min(1, Math.max(0, (now - from) / long)), soft = (t: number) => 1 - (1 - t) ** 3;
/** How each one carries itself: how tall it gets, how wide its flower is, and its leaves as where on the stem, when, how long and how wide. */
const HABIT: Record<FlowerKind, { tall: number; bloom: number; leaves: [at: number, from: number, long: number, wide: number][] }> = {
  blossom: { tall: 1, bloom: 1, leaves: [[0.15, 0.12, 0.21, 0.066], [0.32, 0.24, 0.25, 0.076], [0.49, 0.38, 0.19, 0.058], [0.66, 0.52, 0.12, 0.036]] },
  // Fine leaves, a long way apart.
  cosmos: { tall: 1.12, bloom: 1, leaves: [[0.14, 0.12, 0.22, 0.026], [0.2, 0.16, 0.2, 0.024], [0.4, 0.3, 0.24, 0.026], [0.46, 0.34, 0.18, 0.022], [0.66, 0.5, 0.13, 0.018]] },
  // A tuft at the foot, and a bare stem.
  daisy: { tall: 0.9, bloom: 1.04, leaves: [[0.02, 0.1, 0.24, 0.07], [0.03, 0.16, 0.27, 0.074], [0.05, 0.24, 0.19, 0.058], [0.07, 0.3, 0.2, 0.06], [0.44, 0.44, 0.1, 0.028]] },
  // Low, with round leaves.
  violet: { tall: 0.72, bloom: 0.86, leaves: [[0.04, 0.1, 0.24, 0.11], [0.08, 0.18, 0.28, 0.13], [0.26, 0.28, 0.2, 0.096]] },
};
type Point = [x: number, y: number];
/** A point on the curve, and which way it's heading there, in degrees from straight up. */
const along = (p: Point[], t: number) => {
  const m = 1 - t, at = (i: 0 | 1) => m ** 3 * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t ** 3 * p[3][i], slope = (i: 0 | 1) => 3 * m * m * (p[1][i] - p[0][i]) + 6 * m * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]);
  return { x: at(0), y: at(1), turn: (Math.atan2(slope(0), -slope(1)) * 180) / Math.PI };
};
/** Grows from 0, bare soil, to 1, in flower. 0.2 is a sprout, 0.45 a young plant and 0.74 a bud. It stands on 0,0 of the svg it's in. */
export function Stalk({ kind = "blossom", growth = 1, seed = 1, height: room = 150, bloom: across, petals }: { kind?: FlowerKind; growth?: number; /** Changes how it bends and where its leaves are. */ seed?: number; height?: number; /** How wide the open flower is. It suits the height unless you set it. */ bloom?: number; /** The colour of the petals. */ petals?: string }) {
  const g = Math.min(1, Math.max(0, growth));
  if (g <= 0) return null;
  const habit = HABIT[kind], height = room * habit.tall, bloom = across ?? room * 0.5 * habit.bloom, rand = seeded(seed * 17 + 3), side = rand() > 0.5 ? 1 : -1, bend = rand(0.04, 0.15) * height * side, tip = rand(-0.09, 0.09) * height, up = soft(part(g, 0, 0.78)), tall = height * (0.1 + 0.9 * up);
  const line: Point[] = [[0, 0], [bend * up, -tall * 0.34], [(tip - bend * 0.9) * up, -tall * 0.68], [tip * up, -tall]], top = along(line, 1), open = soft(part(g, 0.76, 0.24)), bud = part(g, 0.5, 0.24);
  // Leaves lower down come first, and are longer.
  const leaves = habit.leaves.map(([at, from, long, wide], i) => ({ at: Math.max(0.02, at + rand(-0.03, 0.03)), out: soft(part(g, from, 0.26)), long: long * height * rand(0.86, 1.14), wide: wide * height * rand(0.92, 1.1), side: i % 2 ? -side : side, turn: at < 0.12 ? rand(52, 74) : rand(34, 56) }));
  const vars: BloomStyle | undefined = petals ? { "--bloom-petal": petals, "--bloom-petal-deep": `color-mix(in srgb, ${petals} 58%, #3A1230)` } : undefined;
  const sepals = [-1, 1, 0].map((s) => <g key={s} transform={`rotate(${n(s * (20 + 130 * open))}) scale(${(bud * (s ? 1 : 1 - open)).toFixed(3)})`} opacity={open > 0.7 ? n(1 - (open - 0.7) / 0.3) : undefined}><Leaf length={bloom * 0.26} width={bloom * 0.1} line={0.7} /></g>);
  return (
    <g style={vars} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M0 0C${line.slice(1).map((p) => p.map(n).join(" ")).join(" ")}`} fill="none" style={{ stroke: STEM }} strokeWidth={n(0.8 + height / 105)} />
      {/* The two seed leaves, which are all a sprout has. */}
      {[-1, 1].map((s) => { const p = along(line, Math.max(0.06, 1 - up * 1.05)), out = soft(part(g, 0.02, 0.14)); return <g key={s} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn + s * (14 + 48 * out))}) scale(${(0.2 + 0.8 * out).toFixed(3)})`}><Leaf length={height * 0.085} width={height * 0.03} line={0.7} /></g>; })}
      {leaves.map((leaf, i) => { if (leaf.out <= 0) return null; const p = along(line, leaf.at); return <g key={i} transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn + leaf.side * (8 + leaf.turn * leaf.out))}) scale(${(0.12 + 0.88 * leaf.out).toFixed(3)})`}><Leaf length={leaf.long} width={leaf.wide} line={0.75} /></g>; })}
      {bud > 0 && <g transform={`translate(${n(top.x)} ${n(top.y)}) rotate(${n(top.turn)})`}>
        {/* A bud is petals, folded, held by three green sepals that fall back as it opens. */}
        {open < 0.5 && <g transform={`scale(${(bud * (1 - open * 1.6)).toFixed(3)})`} style={{ "--bloom-leaf": "var(--bloom-petal, #D58CA0)" } as BloomStyle}>{[-13, 13, 0].map((t) => <g key={t} transform={`rotate(${t})`}><Leaf length={bloom * 0.44} width={bloom * 0.13} line={0.7} /></g>)}</g>}
        {open > 0.12 && sepals}
        {open > 0 && <g transform={`scale(${((bloom / 200) * (0.34 + 0.66 * open)).toFixed(4)})`}><FlowerHead kind={kind} seed={seed + 1} open={open} duration={0} line={n(180 / bloom)} /></g>}
        {open <= 0.12 && sepals}
      </g>}
    </g>
  );
}
/** A seed, half in the ground. */
export function Seed({ size = 9 }: { size?: number }) {
  return <g transform={`rotate(-24) scale(${(size / 10).toFixed(2)})`}><path d="M0-7C4.6-4.4 5.6 1.4 2.6 5.2C1 7-1.6 7-3 5C-5.8 1-4.4-4.6 0-7Z" style={{ fill: "color-mix(in srgb, var(--bloom-heart, #DDAE45) 52%, var(--bloom-ink, #292329))" }} /><path d="M-1.4 3.4C-2.6 0.4-2-2.4-0.4-4.4" fill="none" style={{ stroke: "var(--bloom-paper, #FFFDFA)" }} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" /></g>;
}

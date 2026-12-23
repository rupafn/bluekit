import type { CSSProperties } from "react";
import { FlowerHead } from "@/registry/bloom/bloom-flower";
import { Sprig } from "@/registry/bloom/bloom-plants";
import type { Aesthetic } from "@/packages/bluekit/src/intelligence/bloom/index.ts";
import { FlowerPaper, Stamp, Tart } from "./paper";
import { QuietLink as Link } from "../link";

/** The moon as it's lit, from new (0) through full (0.5) and back. */
export function Moon({ phase, size = 40, x = 0, y = 0 }: { phase: number; size?: number; x?: number; y?: number }) {
  const r = size / 2, k = Math.cos(phase * Math.PI * 2), right = phase < 0.5, rx = Math.abs(k) * r;
  // The lit side is half a circle. The line between light and dark is half an ellipse.
  const lit = `M0 ${-r}A${r} ${r} 0 0 ${right ? 1 : 0} 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${(k > 0) === right ? 0 : 1} 0 ${-r}Z`;
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><circle r={r} fill="#232B52" stroke="var(--bloom-accent)" strokeOpacity="0.55" strokeWidth="0.7" /><path d={lit} fill="#E9E4DA" />{phase > 0.2 && phase < 0.8 && <g fill="#B9B6BC" fillOpacity="0.5"><circle cx={r * (right ? 0.3 : -0.3)} cy={-r * 0.3} r={r * 0.17} /><circle cx={r * (right ? 0.45 : -0.45)} cy={r * 0.2} r={r * 0.11} /><circle cx={r * (right ? 0.15 : -0.2)} cy={r * 0.5} r={r * 0.13} /></g>}</g>;
}
/** A painted border in one blue: a running stem with leaves and flowers, as on the rim of a plate. */
export function PaintedRim({ id }: { id: string }) {
  return (
    <svg className="bl-rim" width="100%" height="44" aria-hidden="true">
      <defs><pattern id={id} width="88" height="44" patternUnits="userSpaceOnUse">
        <path d="M0 22C14 6 30 6 44 22S74 38 88 22" fill="none" stroke="var(--bloom-stem)" strokeWidth="1.6" />
        {[[12, 11.5, -58], [30, 9.6, 34], [56, 33, 128], [75, 34, 214]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M0 0C-4.4 -4 -4 -10.5 0 -15C4 -10.5 4.4 -4 0 0Z" fill="var(--bloom-leaf)" /><path d="M0 -1V-12" stroke="var(--bloom-paper)" strokeWidth="0.7" /></g>)}
        <g transform="translate(44 22) scale(0.14)"><FlowerHead kind="blossom" duration={0} line={7} /></g>
      </pattern></defs>
      <rect width="100%" height="44" fill={`url(#${id})`} />
    </svg>
  );
}
const ART: Record<string, () => React.ReactNode> = {
  "soft-editorial": () => <><img src="/examples/small/jug.webp" alt="" width={360} height={270} loading="lazy" /><h3>Soft Editorial</h3><p>Issue twelve</p><p>Clay, slowly</p></>,
  botanical: () => <><svg viewBox="0 0 190 250" aria-hidden="true"><g transform="translate(84 246)"><Sprig kind="chrysanthemum" seed={1} height={236} line={0.9} /></g></svg><div><h3>Botanical</h3><p><i>Chrysanthemum morifolium</i></p><p>South bed, 14 October</p></div></>,
  coquette: () => <><FlowerPaper id="cover-paper" /><div><h3>Coquette</h3><p>Rose, iris, a little salt</p></div></>,
  "vintage-journal": () => <><p>TANGIER. Ferry 08:40. Oranges, 6 for 10. Rain until noon.</p><h3>Vintage Journal</h3><p>she kept the ticket</p><Stamp className="bl-cover-stamp" /></>,
  "quiet-luxury": () => <><svg viewBox="-50 0 170 210" aria-hidden="true"><g transform="translate(46 208)"><Sprig kind="rose" seed={3} height={196} /></g></svg><h3>Quiet Luxury</h3><p>Eleven rooms, open from April</p></>,
  porcelain: () => <><PaintedRim id="cover-rim" /><h3>Porcelain</h3><p>Sencha, 70 degrees, one minute</p><PaintedRim id="cover-rim-2" /></>,
  "french-patisserie": () => <><h3>French Pâtisserie</h3><p>Violet tart</p><p>4.20</p><Tart /></>,
  "midnight-feminine": () => <><svg viewBox="0 0 360 150" aria-hidden="true"><path d="M20 140A172 172 0 0 1 340 140" fill="none" stroke="var(--bloom-accent)" strokeOpacity="0.45" /><path d="M44 146A146 146 0 0 1 316 146" fill="none" stroke="var(--bloom-accent)" strokeOpacity="0.25" strokeDasharray="1 5" />{[0.08, 0.2, 0.32, 0.5, 0.68, 0.8, 0.92].map((p, i) => { const a = Math.PI * (0.12 + i * 0.1267); return <Moon key={p} phase={p} size={i === 3 ? 42 : 27} x={180 - Math.cos(a) * 172} y={186 - Math.sin(a) * 158} />; })}</svg><h3>Midnight Feminine</h3><p>Moonrise 21:14</p></>,
};
/** The way into an aesthetic, dressed in it. */
export function Cover({ look }: { look: Aesthetic }) {
  return <li className="bl-cover" data-look={look.id} style={look.light as CSSProperties}><div aria-hidden="true">{ART[look.id]()}</div><Link href={`/bloom/aesthetics/${look.id}`}>{look.name}</Link><p>{look.about}</p></li>;
}

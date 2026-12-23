import { FlowerHead, Leaf, type FlowerKind } from "@/registry/bloom/bloom-flower";
import { Sprig, type PlantKind } from "@/registry/bloom/bloom-plants";

const STEMS: [x: number, y: number, turn: number, height: number, kind: PlantKind][] = [[62, 128, -14, 116, "cosmos"], [206, 112, 16, 104, "carnation"], [128, 262, 8, 112, "violet"], [262, 250, -18, 108, "lily"]];
const HEADS: [x: number, y: number, size: number, turn: number, kind: FlowerKind][] = [[134, 40, 0.15, 20, "daisy"], [280, 52, 0.17, 80, "blossom"], [34, 196, 0.17, 140, "blossom"], [196, 178, 0.13, 40, "violet"], [42, 282, 0.12, 200, "violet"], [206, 290, 0.14, 100, "daisy"]];
/** Wrapping paper, printed with the traced flowers. It fills whatever it's in. */
export function FlowerPaper({ id }: { id: string }) {
  return (
    <svg className="bl-paper" width="100%" height="100%" aria-hidden="true">
      <defs><pattern id={id} width="300" height="300" patternUnits="userSpaceOnUse">
        {STEMS.map(([x, y, turn, height, kind], i) => <g key={kind} transform={`translate(${x} ${y}) rotate(${turn})`}><Sprig kind={kind} seed={i + 2} height={height} line={0.7} /></g>)}
        {HEADS.map(([x, y, size, turn, kind], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}><Leaf length={118} turn={130} line={4} /><Leaf length={104} turn={-150} line={4} /><FlowerHead kind={kind} duration={0} line={5} /></g>)}
      </pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
/** A postage stamp with one plant on it. */
export function Stamp({ kind = "violet", price = "4", className }: { kind?: PlantKind; price?: string; className?: string }) {
  const holes = (long: number, at: (d: number) => [number, number]) => Array.from({ length: Math.round(long / 10) + 1 }, (_, i) => { const [x, y] = at(i * 10); return <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="var(--bloom-paper)" />; });
  return (
    <svg className={className} viewBox="-4 -4 118 148" aria-hidden="true">
      <rect width="110" height="140" fill="#FFFDF6" />{holes(110, (d) => [d, 0])}{holes(110, (d) => [d, 140])}{holes(140, (d) => [0, d])}{holes(140, (d) => [110, d])}
      <rect x="10" y="10" width="90" height="120" fill="#C9D8E4" /><g transform="translate(56 124)"><Sprig kind={kind} seed={2} height={100} line={0.9} /></g>
      <text x="16" y="30" fontSize="18" style={{ fill: "var(--bloom-ink)", fontFamily: "var(--bloom-display)" }}>{price}</text>
    </svg>
  );
}
/** A tart seen from above: a crimped edge, cream, and one flower. */
export function Tart({ kind = "violet", className }: { kind?: FlowerKind; className?: string }) {
  const edge = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2, at = (r: number, x: number) => `${(Math.cos(x) * r).toFixed(1)} ${(Math.sin(x) * r).toFixed(1)}`; return `${i ? "" : `M${at(92, a)}`}Q${at(106, (a + b) / 2)} ${at(92, b)}`; }).join("");
  return (
    <svg className={className} viewBox="-104 -104 208 212" aria-hidden="true">
      <path d={edge} fill="#3A1A10" fillOpacity="0.14" transform="translate(2 6)" /><path d={edge} fill="#D99C55" stroke="#8A5224" strokeWidth="1.6" /><circle r="82" fill="#C27F3B" /><circle r="78" fill="#FFF3D6" /><path d="M-60 -30A68 68 0 0 1 -8 -67" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
      <g transform="scale(0.6)"><Leaf length={118} turn={128} line={3} /><Leaf length={112} turn={-140} line={3} /><Leaf length={104} turn={-20} line={3} /><FlowerHead kind={kind} duration={0} line={3.6} /></g>
    </svg>
  );
}

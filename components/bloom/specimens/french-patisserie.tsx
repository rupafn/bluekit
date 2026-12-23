"use client";

import { BloomButton } from "@/registry/bloom/motion/bloom-button/bloom-button";
import { EmbroideryProgress } from "@/registry/bloom/ui/embroidery-progress/embroidery-progress";
import { Tart } from "../paper";
import { RibbonToggle } from "@/registry/bloom/ui/ribbon-toggle/ribbon-toggle";

export default function FrenchPatisserie() {
  return (
    <div className="sp sp-fp">
      <div className="sp-fp-name"><p className="sp-h">Maison Colette</p><p>Open at seven. Closed when it&apos;s gone.</p></div>
      <div className="sp-fp-today"><div className="sp-fp-pics"><Tart /><Tart kind="daisy" /></div><p className="sp-h">Violet tart</p><p>Candied violets, almond cream, butter crust</p><p className="sp-fp-price">4.20</p></div>
      <div className="sp-fp-order"><EmbroideryProgress value={7} max={24} label="Tarts left today" stitch="cross" format={(v, m) => `${v} of ${m}`} /><RibbonToggle label="Tie the box" /><BloomButton flower="daisy" loadingText="Asking the kitchen" successText="It's yours">Keep one for me</BloomButton></div>
      <ul>{[["Pistachio éclair", "3.80"], ["Lemon madeleine", "1.40"], ["Butter brioche", "2.60"], ["Coffee", "2.00"]].map(([what, price]) => <li key={what}><span>{what}</span><span>{price}</span></li>)}</ul>
    </div>
  );
}

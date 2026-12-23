import { BloomButton } from "@/registry/bloom/motion/bloom-button/bloom-button";
import { RibbonReveal } from "@/registry/bloom/motion/ribbon-reveal/ribbon-reveal";
import { FlowerPaper } from "../paper";
import { RibbonToggle } from "@/registry/bloom/ui/ribbon-toggle/ribbon-toggle";

export default function Coquette() {
  return (
    <div className="sp sp-co">
      <FlowerPaper id="co-paper" />
      <div className="sp-co-card"><div>
        <p className="sp-h">Rosalind</p>
        <p>Rose, iris, a little salt</p>
        <div className="sp-co-gift"><RibbonReveal label="Untie the ribbon to see the bottle"><img src="/motion/bottle.webp" alt="A glass perfume bottle" width={700} height={700} /></RibbonReveal></div>
        <p className="sp-co-size">50 ml, made in Grasse. $84</p>
        <RibbonToggle label="Tie it with a ribbon" hint="With a card you write yourself" defaultChecked />
        <BloomButton flower="blossom" successText="In your bag" loadingText="Adding">Add to my bag</BloomButton>
      </div></div>
      <dl className="sp-co-notes"><div><dt>First</dt><dd>Pink pepper and pear skin</dd></div><div><dt>Then</dt><dd>Rose from May, picked before nine</dd></div><div><dt>Last</dt><dd>Iris root, aged for five years, and sea salt</dd></div></dl>
    </div>
  );
}

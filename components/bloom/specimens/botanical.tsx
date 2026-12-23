import { Sprig } from "@/registry/bloom/bloom-plants";
import { GrowingGarden } from "@/registry/bloom/motion/growing-garden/growing-garden";
import { BotanicalCheckbox } from "@/registry/bloom/ui/botanical-checkbox/botanical-checkbox";

export default function Botanical() {
  return (
    <div className="sp sp-bo">
      <svg className="sp-bo-fern" viewBox="0 0 300 420" aria-hidden="true"><g transform="translate(150 416)"><Sprig kind="chrysanthemum" seed={1} height={400} line={1.2} /></g></svg>
      <svg className="sp-bo-euc" viewBox="0 0 200 300" aria-hidden="true"><g transform="translate(100 296)"><Sprig kind="morningglory" seed={2} height={280} line={1} /></g></svg>
      <div className="sp-bo-label"><p className="sp-h">Garden mum</p><p><i>Chrysanthemum morifolium</i></p><dl><div><dt>Where</dt><dd>South bed, in full sun</dd></div><div><dt>Planted</dt><dd>14 October 2024</dd></div><div><dt>Watered</dt><dd>Sunday</dd></div><div><dt>Likes</dt><dd>Pinching out until July</dd></div></dl></div>
      <div className="sp-bo-do"><p className="sp-h">This week</p><BotanicalCheckbox plant="sprig" label="Pinch out the tips" hint="For more, smaller flowers" defaultChecked /><BotanicalCheckbox plant="sprig" label="Stake the tall ones" /><BotanicalCheckbox plant="sprig" label="Check under the leaves" /></div>
      <p className="sp-bo-note">it leans to the gate. let it.</p>
      <div className="sp-bo-bed"><p><b>Cutting bed</b> 11 of 16 planted</p><GrowingGarden value={70} label="Cutting bed, 11 of 16 planted" plants={7} seed={3} species={["daisy", "carnation", "daffodil", "cosmos", "gladiolus"]} colors={["#EFE3C4", "#C58A9A", "#E9CF86", "#D9A6B2", "#B7A8CF"]} /></div>
    </div>
  );
}

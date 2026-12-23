import { FlowerHead } from "@/registry/bloom/bloom-flower";
import { TeaTimer } from "@/registry/bloom/ui/tea-timer/tea-timer";
import { PaintedRim } from "../covers";

export default function Porcelain() {
  return (
    <div className="sp sp-po"><div>
      <PaintedRim id="po-a" />
      <div className="sp-po-in">
        <div className="sp-po-head"><svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="56" fill="none" stroke="var(--bloom-accent)" strokeWidth="1.6" /><circle r="51.5" fill="none" stroke="var(--bloom-petal)" strokeWidth="0.8" /><g transform="scale(0.44)"><FlowerHead kind="blossom" seed={1} duration={0} /></g></svg><p className="sp-h">Mori Tea</p><p>Leaves from six gardens, weighed when you order</p></div>
        <table><caption>How to brew each one</caption><thead><tr><th scope="col">Tea</th><th scope="col">Garden</th><th scope="col">Water</th><th scope="col">Leaf</th><th scope="col">Minutes</th></tr></thead><tbody>{[["Sencha", "Uji", "70°", "4 g", "1"], ["Gyokuro", "Yame", "55°", "6 g", "2"], ["Hojicha", "Kaga", "95°", "4 g", "½"], ["White peony", "Fuding", "80°", "5 g", "3"], ["Tie Guan Yin", "Anxi", "95°", "6 g", "1"]].map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th>{row.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table>
        <TeaTimer label="Sencha, first cup" seconds={60} choices={[]} tea="#9FB46A" />
      </div>
      <PaintedRim id="po-b" />
    </div></div>
  );
}

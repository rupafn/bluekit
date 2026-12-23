import { BloomButton } from "@/registry/bloom/motion/bloom-button/bloom-button";
import { JournalDatePicker } from "@/registry/bloom/ui/journal-date-picker/journal-date-picker";
import { Moon } from "../covers";

/** January 2027. The new moon is on the 7th and the full moon on the 22nd. */
const phase = (day: number) => ((((day - 7.85) / 29.53) % 1) + 1) % 1, TODAY = 21;
export default function MidnightFeminine() {
  return (
    <div className="sp sp-mf">
      <div className="sp-mf-dial">
        <svg viewBox="-250 -250 500 500" role="img" aria-label="The moon on each night of January 2027. It's full on the 22nd.">
          <circle r="226" fill="none" stroke="var(--bloom-accent)" strokeOpacity="0.35" /><circle r="188" fill="none" stroke="var(--bloom-accent)" strokeOpacity="0.6" /><circle r="150" fill="none" stroke="var(--bloom-accent)" strokeOpacity="0.25" strokeDasharray="1 6" />
          {Array.from({ length: 31 }, (_, i) => { const a = (i / 31) * Math.PI * 2 - Math.PI / 2, x = Math.cos(a), y = Math.sin(a), on = i + 1 === TODAY; return <g key={i}><Moon phase={phase(i + 1)} size={on ? 38 : 21} x={x * 188} y={y * 188} />{(i % 5 === 0 || on) && <text x={(x * (on ? 230 : 214)).toFixed(1)} y={(y * (on ? 230 : 214) + 5).toFixed(1)} textAnchor="middle">{i + 1}</text>}</g>; })}
        </svg>
        <div><p className="sp-h">Nearly full</p><p>Thursday 21 January</p><p>Rises 15:52, sets 08:11</p></div>
      </div>
      <div className="sp-mf-write">
        <p className="sp-h">Last night</p>
        <label>What do you remember?<textarea rows={4} defaultValue="A house with too many stairs. Someone had moved the kitchen to the roof, and everybody agreed it was better there." /></label>
        <BloomButton flower="violet" loadingText="Saving" successText="Kept">Keep this dream</BloomButton>
        <JournalDatePicker label="Other nights" today="2027-01-21" defaultValue="2027-01-21" max="2027-01-21" notes={{ "2027-01-07": "new moon" }} mark="circle" />
      </div>
    </div>
  );
}

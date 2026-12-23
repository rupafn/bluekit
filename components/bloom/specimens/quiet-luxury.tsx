import { Sprig } from "@/registry/bloom/bloom-plants";
import { BloomButton } from "@/registry/bloom/motion/bloom-button/bloom-button";
import { JournalDatePicker } from "@/registry/bloom/ui/journal-date-picker/journal-date-picker";

export default function QuietLuxury() {
  return (
    <div className="sp sp-ql">
      <p className="sp-ql-name">Casa Almud</p>
      <svg className="sp-ql-stem" viewBox="-60 0 220 330" aria-hidden="true"><g transform="translate(50 326)"><Sprig kind="rose" seed={3} height={310} /></g></svg>
      <div className="sp-ql-say"><p className="sp-h">Eleven rooms around one old rose.</p><p>Lime walls, linen, oak floors. The kitchen cooks what the garden has. No music, and no telephones at dinner.</p></div>
      <dl><div><dt>Garden room</dt><dd>28 m², from 240 euros</dd></div><div><dt>Tower room</dt><dd>41 m², from 310 euros</dd></div><div><dt>Breakfast</dt><dd>Included, until noon</dd></div></dl>
      <div className="sp-ql-book"><JournalDatePicker label="Arrive" today="2027-04-02" defaultValue="2027-04-15" min="2027-04-02" /><BloomButton flower="violet" loadingText="Asking" successText="We'll write today">Ask for the garden room</BloomButton></div>
    </div>
  );
}

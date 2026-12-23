import { Sprig } from "@/registry/bloom/bloom-plants";
import { PostageNotification } from "@/registry/bloom/ui/postage-notification/postage-notification";
import { ScrapbookGallery } from "@/registry/bloom/ui/scrapbook-gallery/scrapbook-gallery";

export default function VintageJournal() {
  return (
    <div className="sp sp-vj">
      <p className="sp-h">Nora Lindqvist keeps things</p>
      <p className="sp-vj-who">Set designer. Lisbon, mostly. This book holds the last four jobs, and what I'd do differently.</p>
      <div className="sp-vj-card"><p>NO. 3</p><p>The Lodger, a play in two rooms</p><p>Theatre: Sala Azul<br />Built: 11 days in March<br />Wood: borrowed<br />Lamps: 14, one stolen</p></div>
      <div className="sp-vj-photos"><ScrapbookGallery label="From The Lodger" size={196} seed={5} photos={[{ src: "/examples/bottles.webp", alt: "Three tall bottles against a dark wall", note: "act one, stage left" }, { src: "/examples/bowls.webp", alt: "Four bowls stacked by size" }, { src: "/examples/moon.webp", alt: "A large round white jar", note: "this broke nightly" }]} /></div>
      <svg className="sp-vj-ink" viewBox="0 0 170 220" aria-hidden="true"><g transform="translate(80 216)"><Sprig kind="daffodil" seed={3} height={205} line={0.9} /></g></svg><p className="sp-vj-note">never paint a door<br />the day before</p>
      <div className="sp-vj-post"><PostageNotification flat title="Want a set, or a story?" postmark="LISBOA">Write to nora@example.com. I answer on Fridays.</PostageNotification></div>
    </div>
  );
}

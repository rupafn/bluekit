"use client";

import { useMemo, useState } from "react";
import { QuietLink as Link } from "../link";
import * as B from "./pieces";
import { Near } from "./near";

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** An invitation and its answer: two components doing one job. */
export function Invitation() {
  const [name, setName] = useState(""), [wrong, setWrong] = useState(false);
  return (
    <div className="bl-invite">
      <Near tall={440} className="bl-invite-letter"><B.WaxSealReveal initials="H" to="For the neighbours"><h3>Supper in the garden</h3><p>Saturday 12 June, at seven. There&apos;s soup, there&apos;s bread, and there&apos;s a cake that leans. Bring a cardigan. It gets cold by the river.</p></B.WaxSealReveal></Near>
      <div className="bl-invite-words">
        <h3><Link href="/bloom/wax-seal-reveal">Wax Seal Reveal</Link></h3>
        <p>Press the seal. The wax cracks where it was pressed, the flap lifts, and the letter comes out for anyone, with a mouse, a finger or a keyboard.</p>
        <h3><Link href="/bloom/bloom-button">Bloom Button</Link></h3>
        <p>Then answer it. The bud opens only when the answer has really been sent.</p>
        <form className="bl-answer" onSubmit={(e) => e.preventDefault()}>
          <label>Your name<input type="text" value={name} autoComplete="off" aria-invalid={wrong || undefined} aria-describedby={wrong ? "bl-name" : undefined} onChange={(e) => { setName(e.target.value); setWrong(false); }} /></label>
          {wrong && <p id="bl-name" role="alert">Write a name first, so they know who&apos;s coming.</p>}
          <Near tall={52}><B.BloomButton loadingText="Sending" successText="See you there" errorText="Try again" onAction={async () => { if (!name.trim()) { setWrong(true); throw new Error("No name"); } await wait(900); }}>I&apos;ll be there</B.BloomButton></Near>
          <small>This one is only a demonstration. Nothing is sent.</small>
        </form>
      </div>
    </div>
  );
}

const HABITS = [{ id: "pages", name: "Morning pages", goal: 5, plant: "cosmos" }, { id: "walk", name: "Walk outside", goal: 6, plant: "lily", petals: "#A9A2D8" }, { id: "read", name: "Read a chapter", goal: 4, plant: "rose", petals: "#E0B45C" }, { id: "call", name: "Call someone", goal: 2, plant: "violet", petals: "#D0705C" }];
const day = (n: number) => `2027-01-${String(n).padStart(2, "0")}`;
const START: Record<string, string[]> = { pages: [4, 5, 6, 7, 9, 11, 12, 14].map(day), walk: [4, 5, 6, 8, 9, 10, 11, 12, 13, 15].map(day), read: [5, 7, 9, 12, 14].map(day), call: [10].map(day) };
/** One set of data drives both, as it would in an app. */
export function Habits() {
  const [log, setLog] = useState(START), week = useMemo(() => Object.values(log).flat().filter((d) => d >= day(11) && d <= day(17)).length, [log]);
  return (
    <div className="bl-habits">
      <div>
        <h3><Link href="/bloom/habit-garden">Habit Garden</Link></h3>
        <p>Tick a day and that habit&apos;s plant grows. Miss one and it slows down, but it never dies. People have enough apps that tell them off.</p>
        <h3><Link href="/bloom/embroidery-progress">Embroidery Progress Bar</Link></h3>
        <p>The same week, sewn as you go.</p>
        <Near tall={70}><B.EmbroideryProgress value={week} max={17} label="This week" stitch="chain" format={(v: number, m: number) => `${v} of ${m}`} /></Near>
      </div>
      <Near tall={600}><B.HabitGarden habits={HABITS} log={log} onChange={setLog} days={14} today={day(16)} label="Four habits" /></Near>
    </div>
  );
}

/** Motion pieces inside things they'd really be used for. */
export function Moments() {
  return (
    <div className="bl-moments">
      <Near tall={420} className="bl-moments-ink"><B.InkBloom drops={3} ink="#344D40"><img src="/examples/moon.webp" alt="A large round white jar next to a small blue cup" width={1200} height={900} /></B.InkBloom></Near>
      <div className="bl-moments-say"><Near tall={240}><p>The kiln opens on the first Sunday of the month, <B.HandwrittenUnderline tool="brush" duration={0.9}>rain or shine</B.HandwrittenUnderline>.</p></Near>
        <p className="bl-names"><Link href="/bloom/ink-bloom">Ink Bloom</Link> uncovers the picture, and <Link href="/bloom/handwritten-underline">Handwritten Underline</Link> marks the part people forget.</p></div>
      <div className="bl-moments-seed"><Near tall={170}><B.ButterflyHover size={96} species="swallowtail" color="#E2B548" perch="top right"><div className="bl-packet"><h3>Sweet William</h3><p>Sow in June for flowers the next May.</p><p>60 seeds, $4</p></div></B.ButterflyHover></Near>
        <p className="bl-names">Come close and the <Link href="/bloom/butterfly-hover">Butterfly</Link> leaves. Wait, and it returns.</p></div>
      <div className="bl-moments-gift"><Near tall={422}><B.RibbonReveal color="#344D40" paper="#E7E9DC"><div className="bl-gift"><h3>A pottery class for two</h3><p>Any Thursday evening before the end of June. Clay, glaze and tea are included.</p></div></B.RibbonReveal></Near>
        <p className="bl-names">Pull the bow to open the <Link href="/bloom/ribbon-reveal">Ribbon Reveal</Link>.</p></div>
      <Near tall={300} className="bl-moments-petals"><B.PetalCursor><div className="bl-petals"><h3>Cherry week</h3><p>28 March to 5 April. Move across it to try the <Link href="/bloom/petal-cursor">Petal Cursor</Link>.</p></div></B.PetalCursor></Near>
    </div>
  );
}

/** Working controls, laid out like things on a desk. */
export function Desk() {
  const [post, setPost] = useState(0);
  return (
    <div className="bl-desk">
      <div className="bl-desk-date"><Near tall={400}><B.JournalDatePicker label="Collection day" today="2027-01-12" defaultValue="2027-01-21" min="2027-01-12" notes={{ "2027-01-18": "Mei's birthday", "2027-01-29": "seeds arrive" }} isUnavailable={(d: string) => new Date(d).getUTCDay() === 0} /></Near><p className="bl-names"><Link href="/bloom/journal-date-picker">Journal Date Picker</Link> takes arrow keys, notes and closed days.</p></div>
      <div className="bl-desk-tea"><Near tall={440}><B.TeaTimer label="Green tea" seconds={120} /></Near><p className="bl-names"><Link href="/bloom/tea-timer">Tea Timer</Link> keeps time even when the tab sleeps.</p></div>
      <div className="bl-desk-list"><Near tall={260}><div className="bl-list"><B.BotanicalCheckbox label="Water the seedlings" hint="Every other day" defaultChecked plant="flower" /><B.BotanicalCheckbox label="Turn the compost" plant="flower" /><B.RibbonToggle label="Wrap it as a present" hint="Adds a card" defaultChecked /><B.RibbonToggle label="Tell me when it's posted" /></div></Near><p className="bl-names"><Link href="/bloom/botanical-checkbox">Botanical Checkbox</Link> and <Link href="/bloom/ribbon-toggle">Ribbon Toggle</Link> are real form controls.</p></div>
      <div className="bl-desk-scent"><Near tall={330}><B.PerfumeColorPicker label="Label colour" bottle="square" /></Near><p className="bl-names"><Link href="/bloom/perfume-color-picker">Perfume Bottle Colour Picker</Link> reads HEX, RGB and HSL.</p></div>
      <div className="bl-desk-tabs"><Near tall={230}><B.BookmarkTabs label="Quince jam" tabs={[{ id: "in", title: "Ingredients", content: "1 kg of quinces, 900 g of sugar, 1 lemon and 1.2 litres of water." }, { id: "how", title: "Method", content: "Simmer the fruit whole until a knife slides in, then peel, chop and cook it with the sugar until it turns red." }, { id: "notes", title: "Notes", content: "It sets more than you'd expect. Stop early." }]} /></Near><p className="bl-names"><Link href="/bloom/bloom-bookmark-tabs">Bookmark Tabs</Link> also hang down the side.</p>
      <div className="bl-desk-post"><Near tall={120}>{post > 0 ? <B.PostageNotification key={post} title="Your parcel is on its way" tone="success" onClose={() => setPost(0)}>It should arrive on Thursday.</B.PostageNotification> : <button type="button" className="bl-button" onClick={() => setPost(post + 1)}>Post a parcel</button>}</Near><p className="bl-names"><Link href="/bloom/postage-notification">Vintage Postage Notification</Link> lands like a letter.</p></div></div>
    </div>
  );
}

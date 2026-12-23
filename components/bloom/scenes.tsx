"use client";

import { useState, type ReactNode } from "react";
import type { Scene } from "../motion/scenes/kit";
import * as B from "./pieces";

/** Interface pieces have no paused option, so it isn't passed on. */
const own = ({ paused: _, ...rest }: Record<string, any>) => rest;
const Mid = ({ children, wide }: { children: ReactNode; wide?: number }) => <div className="bl-mid"><div style={{ maxWidth: wide }}>{children}</div></div>;

/** A promise that resolves, so the button goes through every state as it would in an app. */
function Saves({ p }: { p: Record<string, any> }) {
  return <B.BloomButton {...own(p)} onAction={p.status === "idle" || p.status === undefined ? () => new Promise((done) => setTimeout(done, 900)) : undefined} status={p.status === "idle" ? undefined : p.status} />;
}
/** Moves on its own only when someone presses the button. */
function Sewing({ p }: { p: Record<string, any> }) {
  const [more, setMore] = useState(0), value = Math.min(100, p.value + more);
  return <><B.EmbroideryProgress {...own(p)} value={value} /><button type="button" className="bl-quiet" onClick={() => setMore(value >= 100 ? 0 : more + 12)}>{value >= 100 ? "Start again" : "Sew some more"}</button></>;
}
function Post({ p }: { p: Record<string, any> }) {
  const [shown, setShown] = useState(true);
  return shown ? <B.PostageNotification {...own(p)} onClose={() => setShown(false)} action={{ label: "Track it", onClick: () => {} }}>It should reach you on Thursday.</B.PostageNotification> : <button type="button" className="bl-quiet" onClick={() => setShown(true)}>Send another</button>;
}
export const scenes: Record<string, Scene> = {
  "bloom-button": ({ p }) => <Mid><div className="bl-center"><Saves p={p} /></div></Mid>,
  "butterfly-hover": ({ p }) => <Mid><B.ButterflyHover {...p}><div className="bl-packet"><h2>Marsh cosmos</h2><p>Sow in April, in the lightest soil you have. Flowers from July until the first frost.</p><p>40 seeds, $4</p></div></B.ButterflyHover></Mid>,
  "wax-seal-reveal": ({ p }) => <Mid wide={440}><B.WaxSealReveal {...own(p)}><h2>You&apos;re invited</h2><p>Supper in the garden, Saturday 12 June at seven. Bring a cardigan. It gets cold by the river.</p></B.WaxSealReveal></Mid>,
  "petal-cursor": ({ p }) => <B.PetalCursor {...p} className="bl-fill"><div className="bl-spring"><h2>Cherry week</h2><p>28 March to 5 April, in the walled garden. Move across this to try it.</p></div></B.PetalCursor>,
  "ribbon-reveal": ({ p }) => <Mid wide={420}><B.RibbonReveal {...p}><div className="bl-gift"><h2>A pottery class for two</h2><p>Any Thursday evening before the end of June. Clay, glaze and tea are included.</p></div></B.RibbonReveal></Mid>,
  "pressed-flowers": ({ p }) => <div className="bl-read" tabIndex={0} role="group" aria-label="Example article. Scroll it to see the plants settle."><B.PressedFlowers {...own(p)}><h2>What came up by itself</h2><p>We didn&apos;t plant the lavender by the wall. It arrived the second summer, from the neighbour&apos;s side, and by August it had taken the warm corner where nothing else would stay.</p><p>So we stopped deciding. Now each spring we clear one bed, water it, and wait to see who turns up. Last year it was cosmos. The year before, a fern that had no business being there.</p><p>We press one of each. The book is getting thick, and the garden is better than the one we drew.</p></B.PressedFlowers></div>,
  "pearl-loading": ({ p }) => <Mid><B.PearlLoading {...p} /></Mid>,
  "ink-bloom": ({ p }) => <Mid wide={560}><B.InkBloom {...p} paper={p.paper || undefined}><img src="/examples/vase.webp" alt="A speckled white vase with two green stems" width={560} height={400} style={{ display: "block", width: "100%", height: "auto", aspectRatio: "7 / 5", objectFit: "cover" }} /></B.InkBloom></Mid>,
  "handwritten-underline": ({ p }) => <Mid wide={620}><p className="bl-say">The kiln is open on Sundays, in the old boathouse <B.HandwrittenUnderline {...own(p)} /></p></Mid>,
  "growing-garden": ({ p }) => <div className="bl-bed"><B.GrowingGarden {...p} /></div>,
  "habit-garden": ({ p }) => <Mid wide={860}><B.HabitGarden {...own(p)} /></Mid>,
  "embroidery-progress": ({ p }) => <Mid wide={460}><Sewing p={p} /></Mid>,
  "journal-date-picker": ({ p }) => <Mid wide={400}><B.JournalDatePicker {...own(p)} isUnavailable={(day: string) => new Date(day).getUTCDay() === 0} /></Mid>,
  "postage-notification": ({ p }) => <Mid wide={440}><Post p={p} /></Mid>,
  "scrapbook-gallery": ({ p }) => <Mid wide={820}><B.ScrapbookGallery {...own(p)} /></Mid>,
  "bloom-bookmark-tabs": ({ p }) => <Mid wide={600}><B.BookmarkTabs {...own(p)} /></Mid>,
  "perfume-color-picker": ({ p }) => <Mid wide={540}><B.PerfumeColorPicker {...own(p)} /></Mid>,
  "tea-timer": ({ p }) => <Mid><B.TeaTimer {...own(p)} /></Mid>,
  "botanical-checkbox": ({ p }) => <Mid wide={360}><div className="bl-list"><B.BotanicalCheckbox {...own(p)} /><B.BotanicalCheckbox {...own(p)} label="Turn the compost" hint={undefined} indeterminate={false} defaultChecked={false} /><B.BotanicalCheckbox {...own(p)} label="Order the bulbs" hint="Before the end of August" indeterminate={false} /></div></Mid>,
  "ribbon-toggle": ({ p }) => <Mid wide={380}><div className="bl-list"><B.RibbonToggle {...own(p)} /><B.RibbonToggle {...own(p)} label="Tell me when it rains" hint={undefined} defaultChecked={false} /></div></Mid>,
};

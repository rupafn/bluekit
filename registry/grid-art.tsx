// The small drawings in the grid examples. They're only for the website, so they aren't installed.
import type { CSSProperties, ReactNode } from "react";

const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
export const icons = {
  wheel: <Icon><path d="M3 9.5h14M10 9.5V16M6 16.5h8" /><path d="M7 9.5C5.8 7.6 6.4 5.5 7.5 4h5c1.1 1.5 1.7 3.6.5 5.5" /></Icon>,
  flame: <Icon><path d="M10 17c3 0 5-2 5-4.8 0-3.2-2.8-4.5-3-8.2-2.2 1.2-3.3 3.2-3.1 5.4-1-.4-1.5-1.2-1.6-2.1C5.9 8.6 5 10.3 5 12.2 5 15 7 17 10 17Z" /></Icon>,
  hand: <Icon><circle cx="7" cy="7" r="2.5" /><path d="M2.5 16c.3-2.8 2-4.5 4.5-4.5s4.2 1.7 4.5 4.5" /><path d="M13 4.8a2.5 2.5 0 0 1 0 4.5M14.5 12c1.7.6 2.7 2 3 4" /></Icon>,
  box: <Icon><path d="M3.5 6.5 10 3l6.5 3.5v7L10 17l-6.5-3.5z" /><path d="M3.5 6.5 10 10l6.5-3.5M10 10v7" /></Icon>,
  clock: <Icon><circle cx="10" cy="10" r="7" /><path d="M10 6v4.3l2.7 1.7" /></Icon>,
  brush: <Icon><path d="m11.5 11.5 5-6.5a1.3 1.3 0 0 0-1.9-1.8l-6 5.5" /><path d="M8.6 8.7c1.6.2 2.7 1.3 2.9 2.8-.6 2.9-2.8 4.8-8 4.5 1.6-1.2 1.2-2.6 1.7-4.2.5-1.7 1.7-2.9 3.4-3.1Z" /></Icon>,
};

const paper: CSSProperties = { boxSizing: "border-box", background: "#FFFFFF", borderRadius: 12, boxShadow: "0 1px 2px #1B1B3A14, 0 8px 20px #1B1B3A14" };
/** Choosing a day. */
export const Week = () => (
  <div style={{ ...paper, width: 156, padding: 12, fontSize: 12, lineHeight: "16px" }}>
    <b style={{ fontWeight: 600 }}>January</b>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, marginTop: 8, textAlign: "center" }}>
      {[12, 13, 14, 15, 16, 19, 20, 21, 22, 23].map((day) => <span key={day} style={{ padding: "5px 0", borderRadius: 7, ...(day === 16 ? { background: "#2343B8", color: "#FFFFFF" } : [13, 20, 22].includes(day) ? { color: "#A1A1AA" } : { background: "#F1F3FA" }) }}>{day}</span>)}
    </div>
  </div>
);
/** A short talk with a teacher. */
export const Chat = () => (
  <div style={{ display: "grid", gap: 8, width: 156, fontSize: 12.5, lineHeight: "17px" }}>
    <span style={{ ...paper, justifySelf: "start", padding: "8px 12px", borderBottomLeftRadius: 4 }}>Can I glaze it blue?</span>
    <span style={{ ...paper, justifySelf: "end", padding: "8px 12px", background: "#4B2E83", color: "#FFFFFF", borderBottomRightRadius: 4 }}>Yes, on Thursday.</span>
    <span style={{ ...paper, justifySelf: "start", padding: "8px 12px", borderBottomLeftRadius: 4 }}>See you then</span>
  </div>
);
/** Three pictures on top of each other. */
export const Stack = ({ photos }: { photos: { src: string }[] }) => (
  <div style={{ position: "relative", width: 156, height: 140 }}>
    {photos.slice(0, 3).map(({ src }, i) => <img key={src} src={src} alt="" draggable={false} style={{ position: "absolute", left: [0, 56, 27][i], top: [8, 0, 36][i], width: 100, height: 100, objectFit: "cover", border: "4px solid #FFFFFF", borderRadius: 12, boxShadow: "0 6px 16px #1B1B3A24", transform: `rotate(${[-7, 6, -1][i]}deg)` }} />)}
  </div>
);
/** Bookings by day. */
export const Bars = () => (
  <div role="img" aria-label="Most bookings are on Saturday" style={{ display: "flex", alignItems: "end", gap: 6, height: 56 }}>
    {[18, 26, 22, 34, 40, 56, 44].map((height, i) => <span key={i} style={{ flex: 1, height, borderRadius: 5, background: i === 5 ? "#2343B8" : "#DCE3F8" }} />)}
  </div>
);

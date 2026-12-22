"use client";

import { part, picture, type Scene } from "./kit";

const CursorEyes = part(() => import("@/registry/motion/cursor/cursor-eyes/cursor-eyes").then((m) => m.CursorEyes));
const CursorPortrait = part(() => import("@/registry/motion/cursor/cursor-portrait/cursor-portrait").then((m) => m.CursorPortrait));
const MagneticButton = part(() => import("@/registry/motion/cursor/magnetic-button/magnetic-button").then((m) => m.MagneticButton));
const CursorSpotlight = part(() => import("@/registry/motion/cursor/cursor-spotlight/cursor-spotlight").then((m) => m.CursorSpotlight));
const CursorFollower = part(() => import("@/registry/motion/cursor/cursor-follower/cursor-follower").then((m) => m.CursorFollower));
const TiltCard = part(() => import("@/registry/motion/cursor/tilt-card/tilt-card").then((m) => m.TiltCard));

/** An owl without pupils. CursorEyes adds them. */
const Owl = () => (
  <svg viewBox="0 0 240 220" role="img" aria-label="A small round owl">
    <path fill="#1F3A4D" d="M120 24c26 0 40 6 54 2 10-3 18-12 24-20 4 18 4 34-2 48 14 20 20 44 20 70 0 58-42 92-96 92s-96-34-96-92c0-26 6-50 20-70-6-14-6-30-2-48 6 8 14 17 24 20 14 4 28-2 54-2Z" />
    <path fill="#2F556C" d="M24 118c0 52 28 84 66 94-22-22-34-56-32-92 0-12-34-14-34-2Zm192 0c0 52-28 84-66 94 22-22 34-56 32-92 0-12 34-14 34-2Z" />
    <path fill="#DDE8EC" d="M120 142c34 0 50 20 48 42-2 18-22 32-48 32s-46-14-48-32c-2-22 14-42 48-42Z" />
    <path fill="none" stroke="#1F3A4D" strokeWidth="3.4" strokeLinecap="round" d="m92 170 7 7 7-7m7 0 7 7 7-7m7 0 7 7 7-7m-42 17 7 7 7-7m7 0 7 7 7-7" />
    <path fill="#DDE8EC" d="M92 74c18 0 28 12 28 34s-10 38-32 38-36-16-36-36 16-36 40-36Zm56 0c-18 0-28 12-28 34s10 38 32 38 36-16 36-36-16-36-40-36Z" />
    <path fill="#E2A93B" d="M120 116c8 0 13 4 11 10-2 7-7 14-11 18-4-4-9-11-11-18-2-6 3-10 11-10Z" />
  </svg>
);

export const scenes: Record<string, Scene> = {
  "cursor-eyes": ({ p }) => <div className="mo-mid mo-night"><CursorEyes {...p} className="mo-owl"><Owl /></CursorEyes><p className="mo-small">Nothing here at this hour</p></div>,
  "cursor-portrait": ({ p }) => <div className="mo-split mo-person"><CursorPortrait images={{} as never} alt="" {...p} /><div><p className="mo-name">Maya Osei</p><p className="mo-small">Designs signs, maps and other things people look at while walking.</p></div></div>,
  "magnetic-button": ({ p }) => <div className="mo-mid"><p className="mo-name">Dinner starts at seven</p><MagneticButton {...p}>Book a table</MagneticButton></div>,
  "cursor-spotlight": ({ p }) => <CursorSpotlight {...p} className="mo-full mo-museum" reveal={<div className="mo-mid"><p className="mo-title mo-lit">Night at<br />the museum</p><p className="mo-small">Bring a torch</p></div>}><div className="mo-mid"><p className="mo-title">Night at<br />the museum</p><p className="mo-small">Bring a torch</p></div></CursorSpotlight>,
  "cursor-follower": ({ p, card }) => <CursorFollower follower="" {...p} className="mo-full"><div className="mo-tiles"><a href="#arches" data-cursor="View project" onClick={(e) => e.preventDefault()}><img loading="lazy" decoding="async" src={picture("/motion/arches.webp", card)} alt="" /><span>Casa Alba</span></a><a href="#silk" data-cursor="Play film" onClick={(e) => e.preventDefault()}><img loading="lazy" decoding="async" src={picture("/motion/silk.webp", card)} alt="" /><span>Forty metres of silk</span></a></div></CursorFollower>,
  "tilt-card": ({ p, card }) => (
    <div className="mo-mid"><TiltCard {...p} className="mo-ticket"><article><img loading="lazy" decoding="async" src={picture("/motion/sea.webp", card)} alt="" /><h3 data-lift="44">Harbour Sessions</h3><p data-lift="24">Friday 9 May, 9pm<br />Pier 4, door B</p><b data-lift="60">0217</b></article></TiltCard></div>
  ),
};

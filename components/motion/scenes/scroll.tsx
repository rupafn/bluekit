"use client";

import { Page, part, picture, type Scene } from "./kit";

const ScrollReveal = part(() => import("@/registry/motion/scroll/scroll-reveal/scroll-reveal").then((m) => m.ScrollReveal));
const ParallaxImage = part(() => import("@/registry/motion/scroll/parallax-image/parallax-image").then((m) => m.ParallaxImage));
const ScrollTextHighlight = part(() => import("@/registry/motion/scroll/scroll-text-highlight/scroll-text-highlight").then((m) => m.ScrollTextHighlight));
const ScrollScale = part(() => import("@/registry/motion/scroll/scroll-scale/scroll-scale").then((m) => m.ScrollScale));
const StickyStack = part(() => import("@/registry/motion/scroll/sticky-stack/sticky-stack").then((m) => m.StickyStack));

const works = [["arches", "Casa Alba", "House"], ["sea", "Ferry terminal", "Transport"], ["bottle", "Aurelle", "Packaging"], ["silk", "Forty metres", "Textile"]];
const steps = [["Send a photo", "Show us the tear. We tell you the price before you post anything.", "#DCE8E2"], ["Post it to us", "Use any box. We pay for the label.", "#D5E2F3"], ["We mend it", "Most coats take six days. You see a picture when it's done.", "#EBD9E3"], ["Wear it home", "If the seam opens within a year, we fix it again for nothing.", "#E3E6EC"]];

export const scenes: Record<string, Scene> = {
  "scroll-reveal": ({ p, still, card }) => <Page still={still} card={card}><p className="mo-name">Selected work</p><ScrollReveal {...p} className="mo-works">{works.concat(works).map(([src, name, kind], i) => <figure key={i}><img loading="lazy" decoding="async" src={picture(`/motion/${src}.webp`, card)} alt="" /><figcaption><b>{name}</b><span>{kind}</span></figcaption></figure>)}</ScrollReveal></Page>,
  "parallax-image": ({ p, still, card }) => <Page still={still} card={card}><p className="mo-name mo-air">The last ferry leaves at ten</p><ParallaxImage src="" alt="" {...p} /><p className="mo-body">Bring something warm. The deck is open the whole way, and the crossing takes an hour and twenty minutes.</p><ParallaxImage {...p} src={picture("/motion/arches.webp", card)} alt="" /><p className="mo-body mo-air">Tickets are sold on the pier.</p></Page>,
  "scroll-text-highlight": ({ p, still, card }) => <Page still={still} card={card}><div className="mo-gap" /><ScrollTextHighlight text="" {...p} className="mo-lead" /><div className="mo-half" /></Page>,
  "scroll-scale": ({ p, still, card }) => <Page still={still} card={card}><p className="mo-name mo-air">A house built around its own shade</p><ScrollScale {...p}><img loading="lazy" decoding="async" src={picture("/motion/arches.webp", card)} alt="Pink arches" className="mo-wide" /></ScrollScale><p className="mo-body">Four rooms, one courtyard, and no need for air conditioning.</p></Page>,
  "sticky-stack": ({ p, still, card }) => <Page still={still} card={card}><p className="mo-name">How mending works</p><StickyStack {...p}>{steps.map(([title, text, back]) => <section key={title} className="mo-step" style={{ backgroundColor: back }}><h3>{title}</h3><p>{text}</p></section>)}</StickyStack><div className="mo-gap mo-half" /></Page>,
};

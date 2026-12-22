"use client";

import { part, picture, type Scene } from "./kit";

const WaveText = part(() => import("@/registry/motion/text/wave-text/wave-text").then((m) => m.WaveText));
const TextReveal = part(() => import("@/registry/motion/text/text-reveal/text-reveal").then((m) => m.TextReveal));
const BlurReveal = part(() => import("@/registry/motion/text/blur-reveal/blur-reveal").then((m) => m.BlurReveal));
const TextScramble = part(() => import("@/registry/motion/text/text-scramble/text-scramble").then((m) => m.TextScramble));
const MaskedTextReveal = part(() => import("@/registry/motion/text/masked-text-reveal/masked-text-reveal").then((m) => m.MaskedTextReveal));
const TypewriterText = part(() => import("@/registry/motion/text/typewriter-text/typewriter-text").then((m) => m.TypewriterText));
const SplitTextHover = part(() => import("@/registry/motion/text/split-text-hover/split-text-hover").then((m) => m.SplitTextHover));

export const scenes: Record<string, Scene> = {
  "wave-text": ({ p }) => <div className="mo-mid"><WaveText text="" {...p} as="p" className="mo-title mo-sea" /><p className="mo-small">Beginner lessons, every Saturday at Fisher Bay</p></div>,
  "text-reveal": ({ p }) => <div className="mo-pad mo-low"><TextReveal text="" {...p} as="p" className="mo-lead" /></div>,
  "blur-reveal": ({ p }) => <div className="mo-mid mo-dim"><BlurReveal text="" {...p} as="p" className="mo-title" /><p className="mo-small">Photographs by Noor Haddad, until 14 March</p></div>,
  "text-scramble": ({ p, card }) => (
    <div className="mo-board">
      {([["SQ 638", null, "On time"], ["NH 842", "Osaka Kansai", "Boarding"], ["CX 520", "Hong Kong", "Gate 21"]] as const).map(([flight, place, state], i) => (
        <div key={flight}><span>{flight}</span>{place === null ? <TextScramble text="" {...p} style={{ fontSize: card ? 21 : 34 }} /> : <TextScramble {...p} text={place} delay={(p.delay ?? 0) + 0.35 * i} style={{ fontSize: card ? 21 : 34 }} />}<span>{state}</span></div>
      ))}
    </div>
  ),
  "masked-text-reveal": ({ p, card }) => <div className="mo-split"><div><MaskedTextReveal text="" {...p} as="p" className="mo-title mo-tight" /></div><img loading="lazy" decoding="async" src={picture("/motion/arches.webp", card)} alt="" /></div>,
  "typewriter-text": ({ p }) => <div className="mo-mid"><div className="mo-search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.6 3.6" /></svg><span><TypewriterText text="" {...p} /></span></div></div>,
  "split-text-hover": ({ p }) => <div className="mo-mid"><SplitTextHover text="" {...p} as="p" className="mo-title mo-tight" /><p className="mo-small">studio@linden.example</p></div>,
};

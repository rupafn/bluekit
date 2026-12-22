"use client";

import { part, type Scene } from "./kit";

const ParticleLogo = part(() => import("@/registry/motion/brand/particle-logo/particle-logo").then((m) => m.ParticleLogo));
const LogoReveal = part(() => import("@/registry/motion/brand/logo-reveal/logo-reveal").then((m) => m.LogoReveal));
const MorphingLogo = part(() => import("@/registry/motion/brand/morphing-logo/morphing-logo").then((m) => m.MorphingLogo));
const LogoDraw = part(() => import("@/registry/motion/brand/logo-draw/logo-draw").then((m) => m.LogoDraw));
const PopReveal = part(() => import("@/registry/motion/brand/pop-reveal/pop-reveal").then((m) => m.PopReveal));

const Leaves = () => (
  <svg viewBox="0 0 120 120" width="180">
    <path fill="#1D5B49" d="M58 62C30 62 14 46 14 18c28 0 44 16 44 44Z" /><path fill="#5E9C6D" d="M62 62c0-28 16-44 44-44 0 28-16 44-44 44Z" />
    <path fill="#A9CDA2" d="M58 66c0 24-14 38-38 38 0-24 14-38 38-38Z" /><path fill="#1D5B49" d="M62 66c24 0 38 14 38 38-24 0-38-14-38-38Z" /><circle cx="60" cy="64" r="7" fill="#E7B7C8" />
  </svg>
);
const Pine = () => (
  <svg viewBox="0 0 220 150" width="300" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M8 128C40 126 62 122 84 104 104 88 116 66 134 60c20-6 34 22 78 30" /><path d="M66 118V38" /><path d="M66 38 48 66h9L40 92h12L34 116h64L80 92h12L75 66h9L66 38Z" />
    <path d="M158 84V50" /><path d="m158 50-12 20h6l-10 16h32l-10-16h6l-12-20Z" /><circle cx="176" cy="26" r="13" /><path d="M20 140c44-6 78 2 112-2s50-6 74-2" />
  </svg>
);

export const scenes: Record<string, Scene> = {
  "particle-logo": ({ p, card }) => <ParticleLogo {...p} particleCount={card ? Math.min(1500, p.particleCount) : p.particleCount} particleSize={card ? Math.min(1.5, p.particleSize) : p.particleSize} radius={card ? 40 : p.radius} className="mo-full mo-kestrel" />,
  "logo-reveal": ({ p }) => <div className="mo-mid"><LogoReveal label="" {...p}><Leaves /></LogoReveal><p className="mo-name">Fieldnote</p></div>,
  "morphing-logo": ({ p, card }) => <div className="mo-mid"><MorphingLogo shapes={[]} label="" {...p} style={{ width: card ? 104 : 190 }} /><p className="mo-small">Changeable, with a chance of everything</p></div>,
  "logo-draw": ({ p }) => <div className="mo-mid"><LogoDraw label="" {...p}><Pine /></LogoDraw><p className="mo-name">Alder and Pine</p></div>,
  "pop-reveal": ({ p }) => <div className="mo-mid"><PopReveal {...p} className="mo-paid"><svg viewBox="0 0 64 64" width="72" role="img" aria-label="Done"><circle cx="32" cy="32" r="30" fill="#1D7A55" /><path d="m20 33 8.5 8.5L45 25" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg><p className="mo-name">Paid</p><p className="mo-small">$48 to Mill Lane Studio</p></PopReveal></div>,
};

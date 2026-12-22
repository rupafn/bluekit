"use client";

import { part, type Scene } from "./kit";

const FloatingImage = part(() => import("@/registry/motion/image/floating-image/floating-image").then((m) => m.FloatingImage));
const TiltImage = part(() => import("@/registry/motion/image/tilt-image/tilt-image").then((m) => m.TiltImage));
const ImageReveal = part(() => import("@/registry/motion/image/image-reveal/image-reveal").then((m) => m.ImageReveal));
const ImageTrail = part(() => import("@/registry/motion/image/image-trail/image-trail").then((m) => m.ImageTrail));
const ImageDisplacement = part(() => import("@/registry/motion/image/image-displacement/image-displacement").then((m) => m.ImageDisplacement));
const PerspectiveImage = part(() => import("@/registry/motion/image/perspective-image/perspective-image").then((m) => m.PerspectiveImage));

export const scenes: Record<string, Scene> = {
  "floating-image": ({ p }) => <div className="mo-mid mo-mint"><FloatingImage src="" alt="" {...p} className="mo-bottle" /></div>,
  "tilt-image": ({ p }) => <div className="mo-mid"><TiltImage src="" alt="" {...p} className="mo-frame" /></div>,
  "image-reveal": ({ p }) => <div className="mo-split mo-flip"><ImageReveal src="" alt="" {...p} ratio="auto" style={{ height: "100%" }} /><div><p className="mo-name">Casa Alba</p><p className="mo-small">A summer house in Almería, built around its own shade.</p></div></div>,
  "image-trail": ({ p, card }) => <ImageTrail images={[]} {...p} size={card ? Math.min(96, p.size) : p.size} spacing={card ? Math.min(46, p.spacing) : p.spacing} className="mo-full"><div className="mo-mid"><p className="mo-title mo-tight" style={{ fontSize: card ? 34 : 72 }}>Ines Duarte</p><p className="mo-small">Photographer. Move over the page.</p></div></ImageTrail>,
  "image-displacement": ({ p }) => <ImageDisplacement src="" alt="" {...p} className="mo-full" />,
  "perspective-image": ({ p }) => <PerspectiveImage layers={[]} alt="" {...p} ratio="auto" className="mo-full mo-square" />,
};

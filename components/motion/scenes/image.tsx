"use client";

import { FloatingImage } from "@/registry/motion/image/floating-image/floating-image";
import { TiltImage } from "@/registry/motion/image/tilt-image/tilt-image";
import { ImageReveal } from "@/registry/motion/image/image-reveal/image-reveal";
import { ImageTrail } from "@/registry/motion/image/image-trail/image-trail";
import { ImageDisplacement } from "@/registry/motion/image/image-displacement/image-displacement";
import { PerspectiveImage } from "@/registry/motion/image/perspective-image/perspective-image";
import type { Scene } from "./kit";

export const scenes: Record<string, Scene> = {
  "floating-image": ({ p }) => <div className="mo-mid mo-mint"><FloatingImage src="" alt="" {...p} className="mo-bottle" /></div>,
  "tilt-image": ({ p }) => <div className="mo-mid"><TiltImage src="" alt="" {...p} className="mo-frame" /></div>,
  "image-reveal": ({ p }) => <div className="mo-split mo-flip"><ImageReveal src="" alt="" {...p} ratio="auto" style={{ height: "100%" }} /><div><p className="mo-name">Casa Alba</p><p className="mo-small">A summer house in Almería, built around its own shade.</p></div></div>,
  "image-trail": ({ p, card }) => <ImageTrail images={[]} {...p} size={card ? Math.min(96, p.size) : p.size} spacing={card ? Math.min(46, p.spacing) : p.spacing} className="mo-full"><div className="mo-mid"><p className="mo-title mo-tight" style={{ fontSize: card ? 34 : 72 }}>Ines Duarte</p><p className="mo-small">Photographer. Move over the page.</p></div></ImageTrail>,
  "image-displacement": ({ p }) => <ImageDisplacement src="" alt="" {...p} className="mo-full" />,
  "perspective-image": ({ p }) => <PerspectiveImage layers={[]} alt="" {...p} ratio="auto" className="mo-full mo-square" />,
};

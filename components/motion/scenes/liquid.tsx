"use client";

import { part, type Scene } from "./kit";

const LiquidReveal = part(() => import("@/registry/motion/liquid/liquid-reveal/liquid-reveal").then((m) => m.LiquidReveal));
const WaterRipple = part(() => import("@/registry/motion/liquid/water-ripple/water-ripple").then((m) => m.WaterRipple));
const LiquidText = part(() => import("@/registry/motion/liquid/liquid-text/liquid-text").then((m) => m.LiquidText));
const LiquidDistortion = part(() => import("@/registry/motion/liquid/liquid-distortion/liquid-distortion").then((m) => m.LiquidDistortion));
const WaterReflection = part(() => import("@/registry/motion/liquid/water-reflection/water-reflection").then((m) => m.WaterReflection));
const FluidBackground = part(() => import("@/registry/motion/liquid/fluid-background/fluid-background").then((m) => m.FluidBackground));

export const scenes: Record<string, Scene> = {
  "liquid-reveal": ({ p }) => <LiquidReveal {...p} className="mo-full mo-ode" />,
  "water-ripple": ({ p }) => <WaterRipple {...p} className="mo-full">{!p.src && <div className="mo-mid mo-onwater"><p className="mo-title">Bathhouse</p><p className="mo-small">Warm pools, open until midnight</p></div>}</WaterRipple>,
  "liquid-text": ({ p }) => <div className="mo-mid"><LiquidText text="" {...p} as="p" className="mo-title mo-tight mo-sea" /></div>,
  "liquid-distortion": ({ p }) => <LiquidDistortion src="" alt="" {...p} className="mo-full" />,
  "water-reflection": ({ p }) => <div className="mo-mid"><WaterReflection {...p} className={p.src ? "mo-bottle" : "mo-title mo-tight"} /></div>,
  "fluid-background": ({ p }) => <FluidBackground {...p} className="mo-full"><div className="mo-cover"><p className="mo-title mo-tight">Slow Paint</p><p>Third album, out now</p></div></FluidBackground>,
};

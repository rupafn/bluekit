"use client";

import { LiquidReveal } from "@/registry/motion/liquid/liquid-reveal/liquid-reveal";
import { WaterRipple } from "@/registry/motion/liquid/water-ripple/water-ripple";
import { LiquidText } from "@/registry/motion/liquid/liquid-text/liquid-text";
import { LiquidDistortion } from "@/registry/motion/liquid/liquid-distortion/liquid-distortion";
import { WaterReflection } from "@/registry/motion/liquid/water-reflection/water-reflection";
import { FluidBackground } from "@/registry/motion/liquid/fluid-background/fluid-background";
import type { Scene } from "./kit";

export const scenes: Record<string, Scene> = {
  "liquid-reveal": ({ p }) => <LiquidReveal {...p} className="mo-full mo-ode" />,
  "water-ripple": ({ p }) => <WaterRipple {...p} className="mo-full">{!p.src && <div className="mo-mid mo-onwater"><p className="mo-title">Bathhouse</p><p className="mo-small">Warm pools, open until midnight</p></div>}</WaterRipple>,
  "liquid-text": ({ p }) => <div className="mo-mid"><LiquidText text="" {...p} as="p" className="mo-title mo-tight mo-sea" /></div>,
  "liquid-distortion": ({ p }) => <LiquidDistortion src="" alt="" {...p} className="mo-full" />,
  "water-reflection": ({ p }) => <div className="mo-mid"><WaterReflection {...p} className={p.src ? "mo-bottle" : "mo-title mo-tight"} /></div>,
  "fluid-background": ({ p }) => <FluidBackground {...p} className="mo-full"><div className="mo-cover"><p className="mo-title mo-tight">Slow Paint</p><p>Third album, out now</p></div></FluidBackground>,
};

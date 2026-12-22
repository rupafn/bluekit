"use client";

import { InteractiveGrid } from "@/registry/motion/background/interactive-grid/interactive-grid";
import { ParticleField } from "@/registry/motion/background/particle-field/particle-field";
import { NoiseBackground } from "@/registry/motion/background/noise-background/noise-background";
import { AuroraBackground } from "@/registry/motion/background/aurora-background/aurora-background";
import { DotWave } from "@/registry/motion/background/dot-wave/dot-wave";
import type { Scene } from "./kit";

export const scenes: Record<string, Scene> = {
  "interactive-grid": ({ p }) => <InteractiveGrid {...p} className="mo-full"><div className="mo-mid"><p className="mo-lead mo-center">Plan rooms<br />to the centimetre</p></div></InteractiveGrid>,
  "particle-field": ({ p }) => <ParticleField {...p} className="mo-full"><div className="mo-pad mo-low"><p className="mo-lead">Every stop, connected</p><p className="mo-small">Live maps for 212 bus networks</p></div></ParticleField>,
  "noise-background": ({ p }) => <NoiseBackground {...p} className="mo-full mo-poster"><div className="mo-cover"><p className="mo-title mo-tight">Low Tide</p><p>A film by Ana Reis</p></div></NoiseBackground>,
  "aurora-background": ({ p }) => <AuroraBackground {...p} className="mo-full"><div className="mo-pad mo-low mo-white"><p className="mo-lead">Tromsø, 1 to 4 March</p><p className="mo-small">Three nights away from any street light</p></div></AuroraBackground>,
  "dot-wave": ({ p }) => <DotWave {...p} className="mo-full"><div className="mo-pad"><p className="mo-lead">Night radio</p><p className="mo-small">From eleven until you fall asleep</p></div></DotWave>,
};

"use client";

import { part, type Scene } from "./kit";

const InteractiveGrid = part(() => import("@/registry/motion/background/interactive-grid/interactive-grid").then((m) => m.InteractiveGrid));
const ParticleField = part(() => import("@/registry/motion/background/particle-field/particle-field").then((m) => m.ParticleField));
const NoiseBackground = part(() => import("@/registry/motion/background/noise-background/noise-background").then((m) => m.NoiseBackground));
const AuroraBackground = part(() => import("@/registry/motion/background/aurora-background/aurora-background").then((m) => m.AuroraBackground));
const DotWave = part(() => import("@/registry/motion/background/dot-wave/dot-wave").then((m) => m.DotWave));

export const scenes: Record<string, Scene> = {
  "interactive-grid": ({ p }) => <InteractiveGrid {...p} className="mo-full"><div className="mo-mid"><p className="mo-lead mo-center">Plan rooms<br />to the centimetre</p></div></InteractiveGrid>,
  "particle-field": ({ p }) => <ParticleField {...p} className="mo-full"><div className="mo-pad mo-low"><p className="mo-lead">Every stop, connected</p><p className="mo-small">Live maps for 212 bus networks</p></div></ParticleField>,
  "noise-background": ({ p }) => <NoiseBackground {...p} className="mo-full mo-poster"><div className="mo-cover"><p className="mo-title mo-tight">Low Tide</p><p>A film by Ana Reis</p></div></NoiseBackground>,
  "aurora-background": ({ p }) => <AuroraBackground {...p} className="mo-full"><div className="mo-pad mo-low mo-white"><p className="mo-lead">Tromsø, 1 to 4 March</p><p className="mo-small">Three nights away from any street light</p></div></AuroraBackground>,
  "dot-wave": ({ p }) => <DotWave {...p} className="mo-full"><div className="mo-pad"><p className="mo-lead">Night radio</p><p className="mo-small">From eleven until you fall asleep</p></div></DotWave>,
};

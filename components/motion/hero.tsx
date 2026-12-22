"use client";

import { useState } from "react";
import { LiquidReveal } from "@/registry/motion/liquid/liquid-reveal/liquid-reveal";

/** The same LiquidReveal that people install. */
export function MotionHero() {
  const [turn, setTurn] = useState(0), [paused, setPaused] = useState(false);
  return (
    <div className="mo-hero">
      <LiquidReveal key={turn} text="BlueKit" water="#0E3A52" color="#F5F8FA" duration={3.6} delay={0.5} waveHeight={0.55} paused={paused} trigger="mount" />
      <div className="mo-bar"><button type="button" onClick={() => { setPaused(false); setTurn(turn + 1); }}>Replay</button><button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button></div>
    </div>
  );
}

"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// The words are in the page from the start. The water arrives in its own file, so it never holds the page up.
const LiquidReveal = dynamic(() => import("@/registry/motion/liquid/liquid-reveal/liquid-reveal").then((m) => m.LiquidReveal));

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

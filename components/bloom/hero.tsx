"use client";

import { useRef, useState } from "react";
import { GrowingGarden } from "@/registry/bloom/motion/growing-garden/growing-garden";

/** The garden at the top of the page. It's the Growing Garden people can install, with its value tied to the pointer and a slider. */
export function HeroGarden() {
  const [value, setValue] = useState(74), last = useRef<[number, number] | null>(null);
  return (
    <div className="bl-hero-garden" onPointerMove={(e) => {
      if (e.pointerType !== "mouse") return;
      const at = last.current; last.current = [e.clientX, e.clientY];
      if (at) setValue((v) => Math.min(100, v + Math.hypot(e.clientX - at[0], e.clientY - at[1]) / 45));
    }} onPointerLeave={() => { last.current = null; }}>
      <GrowingGarden value={value} label="Garden" order="together" rise={1} plants={7} seed={4} duration={1.7} species={["daisy", "violet", "lily", "carnation", "chrysanthemum", "rose", "cosmos"]} colors={["#F0DDA8", "#A9A2D8", "#E9BDC6", "#D98C9D", "#E8B7A2", "#CF6F7C", "#E3A9B6"]} />
      <label className="bl-grow"><span>Open the flowers</span><input type="range" min={0} max={100} value={Math.round(value)} onChange={(e) => setValue(Number(e.target.value))} aria-valuetext={`${Math.round(value)}% grown`} /></label>
    </div>
  );
}

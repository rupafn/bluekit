"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Likely from "next/link";
import { useStill } from "../registry/motion/motion-kit";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { PACKAGE } from "./config";

// The words are in the page from the start. The water arrives in its own file, so it never holds the page up.
const WaterRipple = dynamic(() => import("@/registry/motion/liquid/water-ripple/water-ripple").then((m) => m.WaterRipple));

/** BlueKit's own WaterRipple behind the first words. Drops fall now and then, and the water follows the pointer. */
export function HomeHero() {
  const [paused, setPaused] = useState(false), still = useStill({}), command = `npx ${PACKAGE} init`;
  return (
    <section className="banner">
      <WaterRipple color="#14508C" intensity={0.55} radius={0.4} damping={0.25} rain paused={paused}>
        <div className="banner-in">
          <h1><span>Design in your app.</span> <span>Let your agent code.</span></h1>
          <p>Pick a React component, adjust it on the page, and send the exact changes to Claude Code, Cursor or Codex.</p>
          <div className="banner-do">
            <Likely className="banner-go" href="/components">Browse components</Likely>
            <div className="banner-code"><code>{command}</code><CopyAction text={command}>Copy</CopyAction></div>
          </div>
        </div>
      </WaterRipple>
      {!still && <button className="banner-pause" type="button" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
    </section>
  );
}

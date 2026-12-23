"use client";

import { useState } from "react";
import { FlowerHead, type FlowerKind } from "@/registry/bloom/bloom-flower";
import { Plant, type PlantKind } from "@/registry/bloom/bloom-plants";
import { Seed, Stalk } from "@/registry/bloom/bloom-stalk";
import { palettes } from "@/packages/bluekit/src/intelligence/bloom/palettes.ts";

const PLANTS: [PlantKind, string][] = [["carnation", "Carnation"], ["chrysanthemum", "Chrysanthemum"], ["cosmos", "Cosmos"], ["daffodil", "Daffodil"], ["daisy", "Daisy"], ["gladiolus", "Gladiolus"], ["holly", "Holly"], ["lily", "Lily"], ["morningglory", "Morning glory"], ["rose", "Rose"], ["violet", "Violet"], ["waterlily", "Water lily"]];
const HEADS: [FlowerKind, string][] = [["blossom", "Blossom"], ["cosmos", "Cosmos"], ["daisy", "Daisy"], ["violet", "Violet"]], STAGES: [number, string][] = [[0, "Seed"], [0.2, "Sprout"], [0.46, "Young plant"], [0.74, "Bud"], [1, "In flower"]];

/** All the drawings on one sheet, with their colours and how grown they are to play with. */
export function Plants() {
  const [growth, setGrowth] = useState(100), [palette, setPalette] = useState(palettes[0].id), p = palettes.find((x) => x.id === palette)!, tones = p[p.made];
  const vars = { "--bloom-petal": tones.petal, "--bloom-petal-deep": tones.petalDeep, "--bloom-heart": tones.heart, "--bloom-leaf": tones.leaf, "--bloom-stem": tones.stem, "--bloom-ink": tones.ink, "--bloom-paper": tones.paper, background: tones.paper, color: tones.ink } as React.CSSProperties;
  return (
    <>
      <div className="bl-sheet-do">
        <label>Growth<input type="range" min={5} max={100} value={growth} onChange={(e) => setGrowth(Number(e.target.value))} /></label>
        <label>Colours<select value={palette} onChange={(e) => setPalette(e.target.value)}>{palettes.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      </div>
      <div className="bl-sheet" style={vars}>
        <ul>{PLANTS.map(([kind, name], i) => <li key={kind}><svg viewBox="-120 -262 240 264" role="img" aria-label={name}><Plant kind={kind} growth={growth / 100} height={250} seed={i + 1} line={1.1} /></svg><span>{name}</span><code>plant-{kind}</code></li>)}</ul>
      </div>
      <h2>Flowers, from the front</h2>
      <p>These open petal by petal, so buttons, days and timers can use them.</p>
      <div className="bl-sheet" style={vars}><ul>{HEADS.map(([kind, name], i) => <li key={kind}><svg viewBox="-110 -110 220 220" role="img" aria-label={name}><FlowerHead kind={kind} open={growth / 100} seed={i + 1} duration={0} line={2} /></svg><span>{name}</span></li>)}</ul></div>
      <h2>How a garden plant grows</h2>
      <p>The flower and the leaves are the same drawings. BlueKit works out the stem and the seed in code, so a plant can stop at any point on the way.</p>
      <div className="bl-sheet" style={vars}><ul className="bl-sheet-five">{STAGES.map(([g, name]) => <li key={name}><svg viewBox="-70 -190 140 200" role="img" aria-label={name}><path d="M-60 0C-20-2 20 1 60-1" fill="none" stroke="currentColor" strokeOpacity="0.4" />{g ? <Stalk kind="cosmos" growth={g} height={140} seed={4} /> : <g transform="translate(0 -6)"><Seed size={16} /></g>}</svg><span>{name}</span></li>)}</ul></div>
      <p>To use one, add any Bloom block or component that has it. The drawing comes with it as a small file. They&apos;re free to use in your own projects.</p>
    </>
  );
}

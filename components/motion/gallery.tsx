"use client";

import { QuietLink as Link } from "../link";
import { useMemo, useRef, useState } from "react";
import { CopyAction } from "@/registry/components/action_buttons/copy-action/copy-action";
import { MotionPreview, type Play, type PreviewHandle } from "./preview";
import type { Cost } from "./turns";

export type CardItem = { id: string; title: string; about: string; category: string; also?: string; where: string; tags: string[]; demo: Record<string, unknown>; usage: string; play: Play; cost: Cost };
type Categories = Record<string, { title: string; about: string }>;

export function Card({ item }: { item: CardItem }) {
  const preview = useRef<PreviewHandle>(null);
  return (
    <article className="mo-card">
      <MotionPreview ref={preview} id={item.id} title={item.title} category={item.category} values={item.demo} play={item.play} cost={item.cost} still={`/motion/stills/${item.id}.webp`} />
      <div>
        <h3>{item.title}</h3>
        <p>{item.where}</p>
        <div className="mo-acts">
          <button type="button" onClick={() => preview.current?.replay()} aria-label={`Replay ${item.title}`}>Replay</button>
          <CopyAction text={item.usage} aria-label={`Copy the code for ${item.title}`}>Copy code</CopyAction>
          <Link href={`/motion/${item.id}`} aria-label={`View details of ${item.title}`}>View details</Link>
        </div>
      </div>
    </article>
  );
}

export function Gallery({ items, categories }: { items: CardItem[]; categories: Categories }) {
  const [query, setQuery] = useState(""), [category, setCategory] = useState("");
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => (!category || i.category === category || i.also === category) && words.every((w) => `${i.title} ${i.about} ${i.where} ${i.tags.join(" ")}`.toLowerCase().includes(w)));
  }, [items, query, category]);
  return (
    <>
      <div className="mo-find">
        <label><span className="hidden-words">Search animations</span><input type="search" placeholder="Search, such as water, logo or hover" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <div role="group" aria-label="Category">{[["", "All"], ...Object.entries(categories).map(([id, c]) => [id, c.title])].map(([id, name]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>{name}</button>)}</div>
        <p role="status">{shown.length === items.length ? `${items.length} animations` : `${shown.length} of ${items.length}`}</p>
      </div>
      {shown.length ? <div className="mo-grid">{shown.map((item) => <Card key={item.id} item={item} />)}</div> : <p className="mo-none">Nothing matches “{query}”. <button type="button" onClick={() => { setQuery(""); setCategory(""); }}>Show all animations</button></p>}
    </>
  );
}

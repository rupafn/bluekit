"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CopyAction } from "@/registry/components/action_buttons/copy-action/copy-action";
import { Stage } from "./stage";

export type CardItem = { id: string; title: string; about: string; category: string; also?: string; where: string; tags: string[]; demo: Record<string, unknown>; usage: string; featured: boolean; plays: boolean };
type Categories = Record<string, { title: string; about: string }>;

export function Card({ item, wide }: { item: CardItem; wide?: boolean }) {
  const [turn, setTurn] = useState(0);
  return (
    <article className="mo-card" data-wide={wide || undefined}>
      <Stage id={item.id} category={item.category} values={item.demo} card={!wide} turn={turn} ground="light" label={`${item.title}, live example`} />
      <div>
        <h3>{item.title}</h3>
        <p>{item.where}</p>
        <div className="mo-acts">
          <button type="button" onClick={() => setTurn(turn + 1)} aria-label={`Replay ${item.title}`}>Replay</button>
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

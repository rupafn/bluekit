"use client";

import { useMemo, useState } from "react";
import { CopyAction } from "@/registry/components/action_buttons/copy-action/copy-action";
import { QuietLink as Link } from "../link";
import { BloomMark } from "../bloom/mark";
import { useSite } from "../site-code";
import { loadSource } from "../source";
import { BlockPreview } from "./preview";

export type BlockCard = { id: string; title: string; about: string; category: string; tags: string[]; demo: Record<string, unknown>; preview: { wide: boolean; height: number; gallery?: number }; collection?: "bloom" };
type Categories = Record<string, { title: string; about: string }>;
const SCREENS = [["Desktop", undefined], ["Tablet", 768], ["Phone", 375]] as const;

/** Gets the file only when someone wants it. */
function CopySource({ id, title }: { id: string; title: string }) {
  const [state, setState] = useState("Copy code");
  const copy = async () => { try { await navigator.clipboard.writeText((await loadSource(id)).tsx); setState("Copied"); } catch { setState("Couldn't copy"); } setTimeout(() => setState("Copy code"), 1800); };
  return <button type="button" onClick={copy} aria-label={`Copy the code of ${title}`}><span aria-live="polite">{state}</span></button>;
}
function Card({ item, dark, width, mark }: { item: BlockCard; dark: boolean; width?: number; mark: boolean }) {
  const site = useSite();
  return (
    <article className="blk-card" data-wide={item.preview.wide || undefined}>
      <BlockPreview id={item.id} values={item.demo} wide={item.preview.wide} height={item.preview.gallery ?? item.preview.height} dark={dark} width={width} still bloom={item.collection === "bloom"} label={`${item.title}, preview`} />
      <div>
        <h3><Link href={`/blocks/${item.id}`}>{item.title}</Link>{mark && item.collection === "bloom" && <span className="blk-of"><BloomMark />Bloom</span>}</h3>
        <p>{item.about}</p>
        <div className="mo-acts">
          <Link href={`/blocks/${item.id}`} aria-label={`Try ${item.title}`}>Try it</Link>
          <CopyAction text={`npx shadcn@latest add "${site}/r/${item.id}.json"`} aria-label={`Copy the install command for ${item.title}`}>Copy install command</CopyAction>
          <CopySource id={item.id} title={item.title} />
        </div>
      </div>
    </article>
  );
}

export function BlockGallery({ items, categories, only }: { items: BlockCard[]; categories: Categories; /** Every block here is in this collection, so there's nothing to choose. */ only?: "bloom" }) {
  const [query, setQuery] = useState(""), [category, setCategory] = useState(""), [collection, setCollection] = useState(""), [dark, setDark] = useState(false), [screen, setScreen] = useState(0);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => (!category || i.category === category) && (!collection || (i.collection ?? "bluekit") === collection) && words.every((w) => `${i.title} ${i.about} ${i.tags.join(" ")} ${categories[i.category].title} ${i.collection ?? ""}`.toLowerCase().includes(w)));
  }, [items, categories, query, category, collection]);
  const groups = Object.entries(categories).map(([id, c]) => ({ id, ...c, list: shown.filter((i) => i.category === id) })).filter((g) => g.list.length), used = Object.entries(categories).filter(([id]) => items.some((i) => i.category === id));
  return (
    <>
      <div className="mo-find blk-find">
        <label><span className="hidden-words">Search blocks</span><input type="search" value={query} placeholder={only ? "Search, such as timer or invitation" : "Search, such as cart or password"} onChange={(e) => setQuery(e.target.value)} /></label>
        <p aria-live="polite">{shown.length === items.length ? `${items.length} blocks` : `${shown.length} of ${items.length} blocks`}</p>
        <div role="group" aria-label="Category"><button type="button" aria-pressed={!category} onClick={() => setCategory("")}>All</button>{used.map(([id, c]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(category === id ? "" : id)}>{c.title}</button>)}</div>
        <span className="blk-tools">
          {!only && <span className="seg" role="group" aria-label="Collection">{[["", "Every look"], ["bluekit", "Plain"], ["bloom", "Bloom"]].map(([id, name]) => <button key={id} type="button" aria-pressed={collection === id} onClick={() => setCollection(id)}>{name}</button>)}</span>}
          <span className="seg" role="group" aria-label="Screen">{SCREENS.map(([name], i) => <button key={name} type="button" aria-pressed={i === screen} onClick={() => setScreen(i)}>{name}</button>)}</span>
          <span className="seg" role="group" aria-label="Theme of the previews"><button type="button" aria-pressed={!dark} onClick={() => setDark(false)}>Light</button><button type="button" aria-pressed={dark} onClick={() => setDark(true)}>Dark</button></span>
        </span>
      </div>
      {groups.map((g) => <section className="blk-section" key={g.id} aria-labelledby={`blk-${g.id}`}><header><h2 id={`blk-${g.id}`}>{g.title}</h2><p>{g.about}</p></header><div>{g.list.map((item) => <Card key={item.id} item={item} dark={dark} width={SCREENS[screen][1]} mark={!only} />)}</div></section>)}
      {!groups.length && <p className="mo-none">Nothing fits those words. <button type="button" onClick={() => { setQuery(""); setCategory(""); setCollection(""); }}>Show every block</button></p>}
    </>
  );
}

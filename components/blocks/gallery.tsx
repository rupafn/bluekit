"use client";

import { useMemo, useState } from "react";
import { CopyAction } from "@/registry/components/action_buttons/copy-action/copy-action";
import { QuietLink as Link } from "../link";
import { useSite } from "../site-code";
import { loadSource } from "../source";
import { BlockPreview } from "./preview";

export type BlockCard = { id: string; title: string; about: string; category: string; tags: string[]; demo: Record<string, unknown>; preview: { wide: boolean; height: number; gallery?: number } };
type Categories = Record<string, { title: string; about: string }>;
const SCREENS = [["Desktop", undefined], ["Tablet", 768], ["Phone", 375]] as const;

/** Gets the file only when someone wants it. */
function CopySource({ id, title }: { id: string; title: string }) {
  const [state, setState] = useState("Copy code");
  const copy = async () => { try { await navigator.clipboard.writeText((await loadSource(id)).tsx); setState("Copied"); } catch { setState("Couldn't copy"); } setTimeout(() => setState("Copy code"), 1800); };
  return <button type="button" onClick={copy} aria-label={`Copy the code of ${title}`}><span aria-live="polite">{state}</span></button>;
}
function Card({ item, dark, width }: { item: BlockCard; dark: boolean; width?: number }) {
  const site = useSite();
  return (
    <article className="blk-card" data-wide={item.preview.wide || undefined}>
      <BlockPreview id={item.id} values={item.demo} wide={item.preview.wide} height={item.preview.gallery ?? item.preview.height} dark={dark} width={width} still label={`${item.title}, preview`} />
      <div>
        <h3><Link href={`/blocks/${item.id}`}>{item.title}</Link></h3>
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

export function BlockGallery({ items, categories }: { items: BlockCard[]; categories: Categories }) {
  const [query, setQuery] = useState(""), [category, setCategory] = useState(""), [dark, setDark] = useState(false), [screen, setScreen] = useState(0);
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => (!category || i.category === category) && words.every((w) => `${i.title} ${i.about} ${i.tags.join(" ")} ${categories[i.category].title}`.toLowerCase().includes(w)));
  }, [items, categories, query, category]);
  const groups = Object.entries(categories).map(([id, c]) => ({ id, ...c, list: shown.filter((i) => i.category === id) })).filter((g) => g.list.length), used = Object.entries(categories).filter(([id]) => items.some((i) => i.category === id));
  return (
    <>
      <div className="mo-find blk-find">
        <label><span className="hidden-words">Search blocks</span><input type="search" value={query} placeholder="Search, such as cart or password" onChange={(e) => setQuery(e.target.value)} /></label>
        <p aria-live="polite">{shown.length === items.length ? `${items.length} blocks` : `${shown.length} of ${items.length} blocks`}</p>
        <div role="group" aria-label="Category"><button type="button" aria-pressed={!category} onClick={() => setCategory("")}>All</button>{used.map(([id, c]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(category === id ? "" : id)}>{c.title}</button>)}</div>
        <span className="blk-tools">
          <span className="seg" role="group" aria-label="Screen">{SCREENS.map(([name], i) => <button key={name} type="button" aria-pressed={i === screen} onClick={() => setScreen(i)}>{name}</button>)}</span>
          <span className="seg" role="group" aria-label="Theme of the previews"><button type="button" aria-pressed={!dark} onClick={() => setDark(false)}>Light</button><button type="button" aria-pressed={dark} onClick={() => setDark(true)}>Dark</button></span>
        </span>
      </div>
      {groups.map((g) => <section className="blk-section" key={g.id} aria-labelledby={`blk-${g.id}`}><header><h2 id={`blk-${g.id}`}>{g.title}</h2><p>{g.about}</p></header><div>{g.list.map((item) => <Card key={item.id} item={item} dark={dark} width={SCREENS[screen][1]} />)}</div></section>)}
      {!groups.length && <p className="mo-none">Nothing fits those words. <button type="button" onClick={() => { setQuery(""); setCategory(""); }}>Show every block</button></p>}
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import { QuietLink as Link } from "../link";
import { Stage } from "../motion/stage";

type Entry = { id: string; title: string; about: string; category: string; tags: string[]; aesthetics: string[]; demo: Record<string, unknown> };
/** An index, like the back of a seed catalogue: every name on the left, and the one you point at live on the right. Only that one loads. */
export function Catalogue({ items, categories, looks }: { items: Entry[]; categories: Record<string, { title: string }>; looks: { id: string; name: string }[] }) {
  const [query, setQuery] = useState(""), [look, setLook] = useState(""), [at, setAt] = useState("pearl-loading");
  const shown = useMemo(() => { const words = query.toLowerCase().split(/\s+/).filter(Boolean); return items.filter((i) => (!look || i.aesthetics.includes(look)) && words.every((w) => `${i.title} ${i.about} ${i.tags.join(" ")}`.toLowerCase().includes(w))); }, [items, query, look]);
  const now = items.find((i) => i.id === at)!;
  return (
    <div className="bl-index">
      <div className="bl-index-find">
        <label>Find<input type="search" value={query} placeholder="Such as timer, gift or loading" onChange={(e) => setQuery(e.target.value)} /></label>
        <label>Suits<select value={look} onChange={(e) => setLook(e.target.value)}><option value="">Any aesthetic</option>{looks.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
        <p role="status">{shown.length === items.length ? `${items.length} components` : `${shown.length} of ${items.length}`}</p>
      </div>
      <div className="bl-index-names">
        {Object.entries(categories).map(([id, c]) => { const list = shown.filter((i) => i.category === id); return list.length > 0 && <div key={id} id={id === "motion" ? "motion" : undefined}><h3>{c.title}</h3><ul>{list.map((i) => <li key={i.id} data-now={i.id === at || undefined}><Link href={`/bloom/${i.id}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAt(i.id); }} onFocus={() => setAt(i.id)}>{i.title}</Link><span>{i.about}</span></li>)}</ul></div>; })}
        {!shown.length && <p>Nothing fits. <button type="button" className="bl-quiet" onClick={() => { setQuery(""); setLook(""); }}>Show everything</button></p>}
      </div>
      <div className="bl-index-show"><Stage id={now.id} category={now.category} values={now.demo} look={{}} tall={460} label={`${now.title}, live example`} /><p><strong>{now.title}</strong> {now.about}</p></div>
    </div>
  );
}

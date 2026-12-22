"use client";

import { QuietLink as Link } from "../link";
import { useState } from "react";

type Entry = { id: string; title: string; category: string; also?: string; tags: string[] };
/** The list on the left, with a search that also looks at tags. */
export function MotionSide({ items, categories, here }: { items: Entry[]; categories: Record<string, { title: string }>; here?: string }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean), fits = (i: Entry) => words.every((w) => `${i.title} ${i.tags.join(" ")}`.toLowerCase().includes(w));
  const groups = Object.entries(categories).map(([id, c]) => ({ id, title: c.title, list: items.filter((i) => (i.category === id || i.also === id) && fits(i)) })).filter((g) => g.list.length);
  return (
    <div className="mo-side">
      <label><span className="hidden-words">Search animations</span><input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <Link href="/motion" aria-current={here ? undefined : "page"}>All animations</Link>
      {groups.map((g) => (
        <div className="mo-group" key={g.id} role="group" aria-label={g.title}>
          <p>{g.title}</p>
          {g.list.map((i) => <Link key={i.id} href={`/motion/${i.id}`} aria-current={here === i.id ? "page" : undefined}>{i.title}</Link>)}
        </div>
      ))}
      {!groups.length && <p className="soft">Nothing found.</p>}
    </div>
  );
}

"use client";

import { QuietLink as Link } from "../link";
import { useState } from "react";

type Entry = { id: string; title: string; category: string; also?: string; tags: string[] };
/** The list on the left, with a search that also looks at tags. */
export function MotionSide({ items, categories, here, root = "/motion", what = "animations", all = "All animations", more }: { items: Entry[]; categories: Record<string, { title: string }>; here?: string; root?: string; what?: string; /** The words on the first link. */ all?: string; /** Another group of links, last. */ more?: { title: string; list: [href: string, title: string][] } }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean), fits = (i: Entry) => words.every((w) => `${i.title} ${i.tags.join(" ")}`.toLowerCase().includes(w));
  const groups = Object.entries(categories).map(([id, c]) => ({ id, title: c.title, list: items.filter((i) => (i.category === id || i.also === id) && fits(i)) })).filter((g) => g.list.length);
  return (
    <div className="mo-side">
      <label><span className="hidden-words">Search {what}</span><input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <Link href={root} aria-current={here ? undefined : "page"}>{all}</Link>
      {groups.map((g) => (
        <div className="mo-group" key={g.id} role="group" aria-label={g.title}>
          <p>{g.title}</p>
          {g.list.map((i) => <Link key={i.id} href={`${root}/${i.id}`} aria-current={here === i.id ? "page" : undefined}>{i.title}</Link>)}
        </div>
      ))}
      {more && !words.length && <div className="mo-group" role="group" aria-label={more.title}><p>{more.title}</p>{more.list.map(([href, title]) => <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>{title}</Link>)}</div>}
      {!groups.length && <p className="soft">Nothing found.</p>}
    </div>
  );
}

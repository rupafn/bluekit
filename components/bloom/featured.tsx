"use client";

import { useState } from "react";
import { BlockPreview } from "../blocks/preview";
import { QuietLink as Link } from "../link";

type Item = { id: string; title: string; about: string; demo: Record<string, unknown>; height: number };
/** One working block at a time, so the page only runs what people look at. */
export function Featured({ items }: { items: Item[] }) {
  const [at, setAt] = useState(0), now = items[at];
  return (
    <div className="bl-featured">
      <div role="group" aria-label="Bloom blocks">{items.map((item, i) => <button key={item.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{item.title}</button>)}</div>
      <BlockPreview key={now.id} id={now.id} values={now.demo} wide bloom height={now.height} label={`${now.title}, live example`} />
      <p><span>{now.about}</span> <Link href={`/blocks/${now.id}`}>Change it or copy it</Link></p>
    </div>
  );
}

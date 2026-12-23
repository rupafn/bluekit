"use client";

import { useState } from "react";
import { Playground, type Look, type PlayItem } from "../motion/playground";

/** The playground on the front page. Pick a component, then change it. */
export function Workbench({ items, looks, tall }: { items: PlayItem[]; looks: Look[]; tall: Record<string, number> }) {
  const [id, setId] = useState("embroidery-progress"), item = items.find((i) => i.id === id)!;
  return <><label className="bl-pick">Component<select value={id} onChange={(e) => setId(e.target.value)}>{items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></label><Playground key={id} item={item} looks={looks} tall={tall[id]} /></>;
}

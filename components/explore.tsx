"use client";

import { useState } from "react";
import { FanCarousel } from "../registry/components/navigation/fan-carousel/fan-carousel";
import { QuietLink as Link } from "./link";

export type Feature = { id: string; name: string; short: string; alt: string; title: string; about: string; href: string; go: string };

/** BlueKit's own Fan carousel, with the words for the middle card beside it. */
export function Explore({ features }: { features: Feature[] }) {
  const [at, setAt] = useState(0), now = features[at];
  return (
    <section className="explore">
      <div>
        <h2>Explore BlueKit</h2>
        <div className="explore-words" key={now.id}><h3>{now.title}</h3><p>{now.about}</p><p><Link href={now.href}>{now.go}</Link></p></div>
      </div>
      <FanCarousel label="What's in BlueKit" onSlide={setAt} slides={features.map((f) => ({ src: `/examples/explore-${f.id}.webp`, alt: f.alt, title: f.name, text: f.short }))} />
    </section>
  );
}

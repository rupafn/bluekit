"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type Sections = readonly (readonly [id: string, label: string])[];
const component: Sections = [
  ["try-it", "Try it"],
  ["good-for", "Good for"],
  ["not-for", "Not for"],
  ["add-it", "How to install"],
  ["use-it", "How to use"],
  ["design-reasons", "Design intelligence"],
  ["options", "Options"],
  ["keys", "Keys"],
  ["for-everyone", "For everyone"],
  ["movement", "Movement"],
  ["small-screens", "Small screens"],
  ["speed", "Speed"],
  ["for-your-agent", "For your agent"],
  ["see-also", "See also"],
];

/** Links to each section, with the one on screen marked. without is a list of ids to leave out, with spaces between them. */
export function OnThisPage({ sections: all = component, without = "" }: { sections?: Sections; without?: string }) {
  const sections = useMemo(() => all.filter(([id]) => !without.split(" ").includes(id)), [all, without]);
  const first = sections[0][0];
  const last = sections[sections.length - 1][0];
  const [here, setHere] = useState(first);
  // Sections near the end can't reach the top, so a click decides until the next scroll.
  const clicked = useRef(0);
  const small = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function find() {
      if (Date.now() - clicked.current < 300) return;
      const passed = sections.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140);
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setHere(atEnd ? last : passed.at(-1)?.[0] ?? first);
    }
    find();
    window.addEventListener("scroll", find, { passive: true });
    return () => window.removeEventListener("scroll", find);
  }, [sections, first, last]);

  const go = (id: string) => {
    clicked.current = Date.now();
    setHere(id);
    if (small.current) small.current.open = false;
  };
  const links = sections.map(([id, label]) => (
    <a key={id} href={`#${id}`} aria-current={here === id ? "location" : undefined} onClick={() => go(id)}>{label}</a>
  ));
  return (
    <>
      <nav className="toc" aria-label="On this page"><p>On this page</p>{links}</nav>
      <details className="toc-small" ref={small}><summary>On this page</summary><nav aria-label="On this page">{links}</nav></details>
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

export const sections = [
  ["try-it", "Try it"],
  ["good-for", "Good for"],
  ["not-for", "Not for"],
  ["add-it", "How to install"],
  ["use-it", "How to use"],
  ["options", "Options"],
  ["keys", "Keys"],
  ["for-everyone", "For everyone"],
  ["movement", "Movement"],
  ["small-screens", "Small screens"],
  ["speed", "Speed"],
  ["for-your-agent", "For your agent"],
  ["see-also", "See also"],
] as const;

/** Links to each section, with the one on screen marked. */
export function OnThisPage() {
  const [here, setHere] = useState<string>("try-it");
  // Sections near the end can't reach the top, so a click decides until the next scroll.
  const clicked = useRef(0);
  const small = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function find() {
      if (Date.now() - clicked.current < 300) return;
      const passed = sections.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 140);
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setHere(atEnd ? "see-also" : passed.at(-1)?.[0] ?? "try-it");
    }
    find();
    window.addEventListener("scroll", find, { passive: true });
    return () => window.removeEventListener("scroll", find);
  }, []);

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

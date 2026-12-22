"use client";

import { useEffect, useRef } from "react";

/** The list is long, so this scrolls it to the page you're on. */
export function ShowCurrent() {
  const spot = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const list = spot.current?.parentElement;
    const link = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !link) return;
    const box = list.getBoundingClientRect(), at = link.getBoundingClientRect();
    if (at.bottom > box.bottom - 40) list.scrollTop += at.top - box.top - box.height / 2;
    if (at.right > box.right - 20) list.scrollLeft += at.left - box.left - 40;
  });
  return <span ref={spot} hidden />;
}

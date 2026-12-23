"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";

/** Keeps a space free, and fills it when someone gets close. The page never moves, and nothing loads for parts nobody reaches. */
export function Near({ tall, className, children }: { tall: number; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); watcher.disconnect(); } }, { rootMargin: "320px" });
    watcher.observe(box.current!);
    return () => watcher.disconnect();
  }, []);
  return <div ref={box} className={className} style={{ minHeight: tall }}>{near && <Suspense fallback={null}>{children}</Suspense>}</div>;
}

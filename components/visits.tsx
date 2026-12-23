"use client";

import { useEffect, useRef, useState } from "react";
import { OutlineButton } from "../registry/components/buttons/outline-button/outline-button";
import { ANALYTICS, HOME } from "./config";

type Answer = "yes" | "no" | null;
const KEY = "count-visits", OPEN = "bluekit:cookies";
const page = () => window as unknown as Record<string, unknown> & { dataLayer?: unknown[] };

/** Only the real website counts visits. Your own computer, previews and copies of this project never do. */
const live = () => [new URL(HOME).hostname, `www.${new URL(HOME).hostname}`].includes(location.hostname);
function saved(): Answer {
  try { const answer = localStorage.getItem(KEY); return answer === "yes" || answer === "no" ? answer : null; } catch { return null; }
}

/** Loads Google Analytics. Nothing is asked of Google before this runs. Google's script notices later page changes by itself. */
function start() {
  if (!live()) return;
  const w = page();
  w[`ga-disable-${ANALYTICS}`] = false;
  if (w.dataLayer) return;
  const queue: unknown[] = (w.dataLayer = []);
  // Google's script only reads "arguments" objects, not arrays.
  function gtag(..._: unknown[]) { queue.push(arguments); }
  gtag("js", new Date());
  gtag("config", ANALYTICS, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS}`;
  document.head.append(script);
}
/** Stops counting and removes the cookies Google Analytics set. */
function stop() {
  page()[`ga-disable-${ANALYTICS}`] = true;
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!/^_ga(_|$)/.test(name)) continue;
    for (const domain of ["", `; domain=${location.hostname}`, `; domain=.${new URL(HOME).hostname}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/** Asks once whether a visit may be counted. "Cookie choices" in the footer asks again. */
export function Visits() {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null), from = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!ANALYTICS) return;
    const answer = saved();
    if (answer === "yes") start();
    else if (answer === null && live()) setOpen(true);
    const ask = () => { from.current = document.activeElement as HTMLElement | null; setOpen(true); requestAnimationFrame(() => bar.current?.focus()); };
    addEventListener(OPEN, ask);
    return () => removeEventListener(OPEN, ask);
  }, []);
  function choose(answer: "yes" | "no") {
    try { localStorage.setItem(KEY, answer); } catch { /* Private windows may not allow it, so it asks again next time. */ }
    if (answer === "yes") start(); else stop();
    setOpen(false);
    from.current?.focus();
  }
  if (!open) return null;
  return (
    <section ref={bar} className="visits" aria-label="Cookies" tabIndex={-1}>
      <p>Can we count your visit? Google Analytics uses cookies to show us which pages people read. We don't use it for ads.</p>
      <div><OutlineButton onClick={() => choose("no")}>Decline</OutlineButton><OutlineButton onClick={() => choose("yes")}>Allow</OutlineButton></div>
    </section>
  );
}
/** Opens the question again, so people can change their answer. */
export function CookieChoices() {
  return ANALYTICS ? <button type="button" className="foot-link" onClick={() => dispatchEvent(new Event(OPEN))}>Cookie choices</button> : null;
}

"use client";

import { useEffect, useState } from "react";

export function ThemeButton() {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const read = () => setDark((document.documentElement.dataset.theme ?? (system.matches ? "dark" : "light")) === "dark");
    read();
    system.addEventListener("change", read);
    return () => system.removeEventListener("change", read);
  }, []);
  function change() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* Private windows may not allow it. */ }
    setDark(!dark);
  }
  // Named after the mode it switches to. Hidden until the current one is known, so the word doesn't flip on load.
  return <button type="button" className="theme" data-ready={dark !== null} aria-label={dark ? "Light mode" : "Dark mode"} onClick={change}>{dark ? "Light" : "Dark"}</button>;
}

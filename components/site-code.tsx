"use client";

import { useEffect, useState } from "react";
import { Code } from "./code";

/** This website's own address, so that commands work wherever it runs. */
export function useSite() {
  const [site, setSite] = useState("http://localhost:3000");
  useEffect(() => {
    if (window.location.protocol.startsWith("http") && !document.documentElement.dataset.preview) setSite(window.location.origin);
  }, []);
  return site;
}
/** Code with {site} filled in. */
export function SiteCode({ tabs }: { tabs: { name: string; code: string }[] }) {
  const site = useSite();
  return <Code tabs={tabs.map((t) => ({ ...t, code: t.code.replaceAll("{site}", site) }))} />;
}

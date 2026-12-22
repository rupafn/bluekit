"use client";

import { useEffect, useState } from "react";
import { Code } from "./code";
import { HOME } from "./config";

/** Used until the page has loaded, and by search engines. After that the real address takes over. */
const START = process.env.NODE_ENV === "production" ? HOME : "http://localhost:3000";

/** This website's own address, so that commands work wherever it runs. */
export function useSite() {
  const [site, setSite] = useState(START);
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

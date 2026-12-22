"use client";

import { useEffect, useState } from "react";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";

/** Give a function for code that should only load when someone opens its tab. */
export type Tab = { name: string; code: string | (() => Promise<string>) };

export function Code({ tabs }: { tabs: Tab[] }) {
  const [at, setAt] = useState(0), [loaded, setLoaded] = useState<Record<string, string>>({}), [failed, setFailed] = useState<string | null>(null), [tries, setTries] = useState(0);
  const tab = tabs[at] ?? tabs[0], { name, code: given } = tab, later = typeof given === "function";
  useEffect(() => {
    if (typeof given !== "function") return;
    let gone = false;
    setFailed(null);
    given().then((code) => { if (!gone) setLoaded((all) => (all[name] === code ? all : { ...all, [name]: code })); }, () => { if (!gone) setFailed(name); });
    return () => { gone = true; };
    // A new function with the same name is the same code with other settings, so it's read again below without a flash.
  }, [name, given, tries]);
  const code = later ? loaded[name] : (given as string);
  return (
    <div className="code">
      <div className="code-top">
        {tabs.length > 1 ? (
          <div className="seg" role="group" aria-label="File">
            {tabs.map((t, i) => <button key={t.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{t.name}</button>)}
          </div>
        ) : <span>{name}</span>}
        {code !== undefined && <CopyAction key={name} text={code}>Copy</CopyAction>}
      </div>
      {code !== undefined ? <pre tabIndex={0}><code>{code}</code></pre>
        : failed === name ? <p className="code-wait" role="alert">This file didn&apos;t load. <button type="button" onClick={() => setTries(tries + 1)}>Try again</button></p>
        : <p className="code-wait" role="status">Loading {name}</p>}
    </div>
  );
}

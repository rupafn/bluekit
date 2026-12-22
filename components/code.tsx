"use client";

import { useState } from "react";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";

export function Code({ tabs }: { tabs: { name: string; code: string }[] }) {
  const [at, setAt] = useState(0);
  const tab = tabs[at] ?? tabs[0];
  return (
    <div className="code">
      <div className="code-top">
        {tabs.length > 1 ? (
          <div className="seg" role="group" aria-label="File">
            {tabs.map((t, i) => <button key={t.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{t.name}</button>)}
          </div>
        ) : <span>{tab.name}</span>}
        <CopyAction key={tab.name} text={tab.code}>Copy</CopyAction>
      </div>
      <pre tabIndex={0}><code>{tab.code}</code></pre>
    </div>
  );
}

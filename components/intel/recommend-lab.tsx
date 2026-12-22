"use client";

import { QuietLink as Link } from "../link";
import { useMemo, useState } from "react";
import { recommendComponents } from "../../packages/bluekit/src/intelligence/design/recommend.ts";
import { Lines } from "./direction-lab";

const START: [string, string, string][] = [["Settings", "User settings page", "Edit personal information\nChange password\nManage notifications"], ["Pricing", "Subscription pricing page", "Compare plans\nSwitch between monthly and yearly\nCommon questions"], ["Orders", "Admin orders page", "Search and filter orders\nView order history\nRefund an order"], ["Sales charts", "Sales dashboard with charts", ""]];

export function RecommendLab() {
  const [useCase, setUseCase] = useState(START[0][1]);
  const [needs, setNeeds] = useState(START[0][2]);
  const result = useMemo(() => { try { return { data: recommendComponents({ useCase, requirements: needs.split("\n").map((n) => n.trim()).filter(Boolean).slice(0, 20) }) }; } catch (error) { return { problem: (error as Error).message }; } }, [useCase, needs]);
  const r = result.data;
  return (
    <div className="lab">
      <div className="lab-in">
        <div className="starts" role="group" aria-label="Examples">{START.map(([name, u, n]) => <button key={name} type="button" className="plain" aria-pressed={u === useCase} onClick={() => { setUseCase(u); setNeeds(n); }}>{name}</button>)}</div>
        <label>What you're building<input value={useCase} onChange={(e) => setUseCase(e.target.value)} /></label>
        <label>What people need to do, one on each line<textarea rows={5} value={needs} onChange={(e) => setNeeds(e.target.value)} /></label>
      </div>
      <div className="lab-out" aria-live="polite">
        {r ? (
          <>
            <ol className="picks">{r.recommended.map((c) => <li key={c.id}><h2><Link href={`/components/${c.id}`}>{c.name}</Link></h2><p>{c.why[0]}</p><p className="soft">{c.place}</p></li>)}</ol>
            {!r.recommended.length && <p>No component matches that yet. Try other words.</p>}
            {r.missing.length > 0 && <><h3>BlueKit doesn't have</h3><dl className="props">{r.missing.map((m) => <div key={m.what}><dt>{m.what}</dt><dd>{m.instead}</dd></div>)}</dl></>}
            <h3>Layout</h3><Lines of={r.layout} />
            {r.alternatives.length > 0 && <><h3>Consider</h3><ul>{r.alternatives.map((a) => <li key={a.insteadOf + a.consider}><Link href={`/components/${a.consider}`}>{a.consider.replace(/-/g, " ")}</Link> in place of {a.insteadOf.replace(/-/g, " ")}. {a.when}</li>)}</ul></>}
            <p className="soft">{r.note}</p>
          </>
        ) : <p className="bad" role="alert">{result.problem}</p>}
      </div>
    </div>
  );
}

"use client";

import { QuietLink as Link } from "../link";
import { useMemo, useState } from "react";
import { getDesignDirection, type DirectionInput } from "../../packages/bluekit/src/intelligence/design/directions.ts";

const TONES = ["calm", "focused", "encouraging", "playful", "serious", "premium", "friendly", "technical"];
const START: [string, string, string, string, string[]][] = [["Habit tracker", "Habit tracker", "Daily dashboard", "Busy parents", ["calm", "encouraging"]], ["Clinic booking", "Clinic booking", "Appointment form", "Older patients", ["calm"]], ["Expense ledger", "Expense ledger", "Transactions list", "Accountants", ["serious"]], ["API docs", "API documentation", "Documentation", "Developers", ["technical"]]];

export function DirectionLab() {
  const [productType, setProduct] = useState(START[0][1]);
  const [pageType, setPage] = useState(START[0][2]);
  const [audience, setAudience] = useState(START[0][3]);
  const [tone, setTone] = useState<string[]>(START[0][4]);
  const result = useMemo(() => {
    const input: DirectionInput = { productType, pageType, audience, tone };
    try { return { data: getDesignDirection(input) }; } catch (error) { return { problem: (error as Error).message }; }
  }, [productType, pageType, audience, tone]);
  const d = result.data;
  return (
    <div className="lab">
      <div className="lab-in">
        <div className="starts" role="group" aria-label="Examples">{START.map(([name, p, page, a, t]) => <button key={name} type="button" className="plain" aria-pressed={productType === p && pageType === page} onClick={() => { setProduct(p); setPage(page); setAudience(a); setTone(t); }}>{name}</button>)}</div>
        <label>What it's for<input value={productType} onChange={(e) => setProduct(e.target.value)} /></label>
        <label>The page<input value={pageType} onChange={(e) => setPage(e.target.value)} /></label>
        <label>Who uses it<input value={audience} onChange={(e) => setAudience(e.target.value)} /></label>
        <fieldset><legend>How it should feel</legend>{TONES.map((t) => <label key={t} className="tick"><input type="checkbox" checked={tone.includes(t)} onChange={() => setTone(tone.includes(t) ? tone.filter((x) => x !== t) : [...tone, t])} />{t}</label>)}</fieldset>
      </div>
      <div className="lab-out" aria-live="polite">
        {d ? (
          <>
            <h2>{d.direction}</h2>
            <p className="soft">{d.why[0]}</p>
            <dl className="props">
              <div><dt>Layout</dt><dd>{d.layout.approach}</dd></div>
              <div><dt>Density</dt><dd>{d.density.level[0].toUpperCase() + d.density.level.slice(1)}. {d.density.meaning}</dd></div>
              <div><dt>Type</dt><dd><Lines of={d.typography} /></dd></div>
              <div><dt>Colour</dt><dd><Lines of={[d.color.approach, ...d.color.guidance]} /></dd></div>
              <div><dt>Spacing</dt><dd><Lines of={d.spacing.guidance} /></dd></div>
              <div><dt>Components</dt><dd className="inline-links">{d.components.map((c) => <Link key={c.id} href={`/components/${c.id}`}>{c.name}</Link>)}</dd></div>
              <div><dt>Interaction</dt><dd><Lines of={d.interaction} /></dd></div>
              {d.audience.length > 0 && <div><dt>For these people</dt><dd><Lines of={d.audience} /></dd></div>}
              <div><dt>Avoid</dt><dd><Lines of={d.avoid} /></dd></div>
            </dl>
            <p className="soft">{d.basedOn.product.startsWith("Not") ? d.basedOn.product : `Based on: ${d.basedOn.product}${d.basedOn.page.startsWith("Not") ? "" : `, ${d.basedOn.page.toLowerCase()}`}`}. {d.why[1]}</p>
          </>
        ) : <p className="bad" role="alert">{result.problem}</p>}
      </div>
    </div>
  );
}
export const Lines = ({ of }: { of: string[] }) => (of.length === 1 ? <>{of[0]}</> : <ul>{of.map((l) => <li key={l}>{l}</li>)}</ul>);

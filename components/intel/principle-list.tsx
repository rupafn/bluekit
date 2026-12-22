"use client";

import { QuietLink as Link } from "../link";
import { useState } from "react";
import type { Evidence, PrincipleCategory } from "../../packages/bluekit/src/intelligence/design/types.ts";

export type Row = { id: string; name: string; category: PrincipleCategory; evidence: Evidence; summary: string; words: string };

export function PrincipleList({ rows, categories, evidence }: { rows: Row[]; categories: Record<string, string>; evidence: Record<string, { label: string }> }) {
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [kind, setKind] = useState("");
  const wanted = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter((r) => (!category || r.category === category) && (!kind || r.evidence === kind) && wanted.every((w) => r.words.includes(w)));
  return (
    <>
      <div className="filters">
        <label>Search<input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="form, pricing, contrast" /></label>
        <label>Subject<select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{Object.entries(categories).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label>Support<select value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All</option>{Object.entries(evidence).map(([id, e]) => <option key={id} value={id}>{e.label}</option>)}</select></label>
      </div>
      <p className="count" role="status">{shown.length} of {rows.length}</p>
      {shown.length ? (
        <ul className="rows">
          {shown.map((r) => <li key={r.id}><h2><Link href={`/design/principles/${r.id}`}>{r.name}</Link></h2><p>{r.summary}</p><span>{evidence[r.evidence].label}</span></li>)}
        </ul>
      ) : <div className="nothing"><p>No principle matches that.</p><button type="button" className="plain" onClick={() => { setText(""); setCategory(""); setKind(""); }}>Show all</button></div>}
    </>
  );
}

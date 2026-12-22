"use client";

import { useEffect, useMemo, useState } from "react";
import type * as Engine from "../../packages/bluekit/src/intelligence/architecture/index.ts";
import { STRUCTURE_SAMPLES } from "./structure-samples";

/** Shows the real analysis on invented projects. mode "plan" adds the choice of changes and the result. */
export function StructureLab({ mode }: { mode: "analysis" | "plan" }) {
  const [id, setId] = useState(STRUCTURE_SAMPLES[0].id);
  const [chosen, setChosen] = useState<number[] | null>(null);
  const [engine, setEngine] = useState<typeof Engine | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { import("../../packages/bluekit/src/intelligence/architecture/index.ts").then(setEngine, () => setFailed(true)); }, []);
  const sample = STRUCTURE_SAMPLES.find((s) => s.id === id)!;
  const data = useMemo(() => {
    if (!engine) return null;
    const plan = engine.suggestPlan(sample.project);
    return { shape: engine.analyzeStructure(sample.project), issues: engine.detectIssues(sample.project), plan };
  }, [engine, sample]);
  const picked = useMemo(() => {
    if (!engine || !data) return null;
    const numbers = chosen ?? data.plan.changes.map((c) => c.number);
    const selection = engine.selectChanges(sample.project, data.plan, numbers);
    return { numbers, selection, preview: engine.previewPlan(sample.project, selection.plan) };
  }, [engine, data, chosen, sample]);

  return (
    <div className="lab">
      <div className="lab-in">
        <label>Example project<select value={id} onChange={(e) => { setId(e.target.value); setChosen(null); }}>{STRUCTURE_SAMPLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
        <p className="soft">{sample.note}</p>
        <h3>Files</h3>
        <pre className="tree" tabIndex={0}>{sample.project.files.map((f) => f.path).join("\n")}</pre>
        <p className="simulated">This is a simulation with an invented project. Nothing on your computer is read or changed.</p>
      </div>
      <div className="lab-out" aria-live="polite">
        {failed ? <p className="bad" role="alert">The analysis didn't load. Reload the page to try again.</p> : !data || !picked ? <p>Reading the project…</p> : mode === "analysis" ? (
          <>
            <h2>{data.shape.architecture.name}</h2>
            <p>{data.shape.architecture.what}</p>
            <dl className="props">
              <div><dt>Framework</dt><dd>{data.shape.framework.name}, {data.shape.framework.language}</dd></div>
              <div><dt>File names</dt><dd>{data.shape.conventions.componentFiles}</dd></div>
              <div><dt>Imports</dt><dd>{data.shape.conventions.imports}{data.shape.conventions.aliases.length ? ` (${data.shape.conventions.aliases.join(", ")})` : ""}</dd></div>
              <div><dt>Used most</dt><dd>{data.shape.dependencies.mostUsed.map((m) => `${m.path.split("/").at(-1)}, by ${m.usedBy} files`).join(". ") || "Nothing is shared by several files."}</dd></div>
            </dl>
            <h3>What works</h3><ul>{data.shape.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
            <h3>Findings</h3>
            {data.issues.issues.length ? <div className="findings">{data.issues.issues.map((i) => (
              <details key={i.id}><summary><span><strong>{i.title}</strong><small>{i.suggestion ? "Suggestion" : "Worth a look"}. How sure: {i.confidence}</small></span></summary>
                <div><p>{i.evidence}</p><p><strong>What to do.</strong> {i.action} {i.reason}</p><p><strong>If you leave it.</strong> {i.leaveIt}</p><p className="soft">{i.files.join(", ")}</p></div></details>
            ))}</div> : <p>{data.issues.summary}</p>}
          </>
        ) : !data.plan.changes.length ? (
          <><h2>No changes suggested</h2><p>{data.plan.summary}</p><ul>{data.shape.strengths.map((s) => <li key={s}>{s}</li>)}</ul></>
        ) : (
          <>
            <h2>Choose what to approve</h2>
            <ul className="changes">
              {data.plan.changes.map((c) => (
                <li key={c.number}><label className="tick"><input type="checkbox" checked={picked.numbers.includes(c.number)} onChange={() => setChosen(picked.numbers.includes(c.number) ? picked.numbers.filter((n) => n !== c.number) : [...picked.numbers, c.number])} /><span><strong>{c.number}. {c.operation === "move" ? "Move" : "Rename"} {c.from.split("/").at(-1)}</strong><small>to {c.to}</small></span></label><p className="soft">{c.reason}{c.needs.length ? ` Needs change ${c.needs.join(" and ")}.` : ""}</p></li>
              ))}
            </ul>
            {picked.selection.added.length > 0 && <p className="heads-up" role="status">{picked.selection.note}</p>}
            {picked.selection.plan.changes.length ? (
              <>
                <h3>Folders after</h3><pre className="tree" tabIndex={0}>{picked.preview.after}</pre>
                <h3>Imports to update</h3>
                {picked.preview.importUpdates.length ? <dl className="props">{picked.preview.importUpdates.map((u) => <div key={u.newFile + u.line}><dt>{u.newFile.split("/").at(-1)}</dt><dd><code>{u.from}</code> becomes <code>{u.to}</code></dd></div>)}</dl> : <p>None.</p>}
                <h3>Know before you say yes</h3><ul>{picked.selection.plan.risks.map((r) => <li key={r}>{r}</li>)}</ul>
              </>
            ) : <p>Nothing is chosen, so nothing would change. That's a fine answer too.</p>}
          </>
        )}
      </div>
    </div>
  );
}

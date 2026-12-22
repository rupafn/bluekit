"use client";

import { QuietLink as Link } from "../link";
import { useState } from "react";
import type { AuditResult, FindingCategory } from "../../packages/bluekit/src/intelligence/design/audit/types.ts";
import { CopyAction } from "../../registry/components/action_buttons/copy-action/copy-action";
import { AUDIT_SAMPLES } from "./audit-samples";

const LABELS: Record<FindingCategory, string> = { confirmed: "Confirmed", usability: "Usability", manual: "Check by hand", visual: "Visual" };
const MEANING: Record<FindingCategory, string> = { confirmed: "Confirmed issue", usability: "Possible usability concern", manual: "Check by hand", visual: "Visual suggestion" };

export function AuditLab() {
  const [code, setCode] = useState(AUDIT_SAMPLES[0].code);
  const [sample, setSample] = useState(AUDIT_SAMPLES[0].id);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [checked, setChecked] = useState("");
  const [state, setState] = useState<"ready" | "working" | "failed">("ready");
  const [only, setOnly] = useState<FindingCategory | "">("");

  async function run(event?: React.FormEvent) {
    event?.preventDefault();
    if (!code.trim()) { setResult(null); return; }
    setState("working");
    try {
      // The parser is only loaded when someone uses it.
      const { auditUi } = await import("../../packages/bluekit/src/intelligence/design/audit/audit.ts");
      setResult(auditUi({ files: [{ path: "Component.tsx", content: code }] }));
      setChecked(code); setOnly(""); setState("ready");
    } catch { setState("failed"); }
  }
  function choose(id: string) { const s = AUDIT_SAMPLES.find((x) => x.id === id); setSample(id); if (s) { setCode(s.code); setResult(null); } }
  const list = result?.findings.filter((f) => !only || f.category === only) ?? [];
  return (
    <div className="lab lab-tall">
      <form className="lab-in" onSubmit={run}>
        <label>Start from<select value={sample} onChange={(e) => choose(e.target.value)}>{AUDIT_SAMPLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}{sample === "own" && <option value="own">Your own code</option>}</select></label>
        <label>JSX or TSX<textarea className="code-in" spellCheck={false} rows={24} value={code} onChange={(e) => { setCode(e.target.value); setSample("own"); }} /></label>
        <div className="lab-go"><button type="submit" className="go" disabled={!code.trim()} aria-busy={state === "working"}>{state === "working" ? "Checking" : "Check this code"}</button><p className="soft">{AUDIT_SAMPLES.find((s) => s.id === sample)?.note ?? "It stays in your browser, and it's never run."}</p></div>
        {state === "failed" && <p className="bad" role="alert">The checker didn't load. Check your connection and try again.</p>}
      </form>
      <div className="lab-out" aria-live="polite">
        {!result ? <div className="nothing"><p>Choose a sample or paste your own code, then check it. Results show up here.</p></div> : (
          <>
            <h2>{result.unread.length ? "This couldn't be read" : result.findings.length ? `${result.findings.length} ${result.findings.length === 1 ? "finding" : "findings"}` : "Nothing to fix in the code"}</h2>
            {result.unread.map((u) => <p key={u.file} className="bad">{u.reason}</p>)}
            {checked !== code && <p className="soft">You've changed the code since this check.</p>}
            {result.findings.length > 1 && (
              <div className="starts" role="group" aria-label="Show">
                <button type="button" className="plain" aria-pressed={!only} onClick={() => setOnly("")}>All {result.findings.length}</button>
                {(Object.keys(LABELS) as FindingCategory[]).filter((c) => result.counts[c]).map((c) => <button key={c} type="button" className="plain" aria-pressed={only === c} onClick={() => setOnly(c)}>{LABELS[c]} {result.counts[c]}</button>)}
              </div>
            )}
            <div className="findings">
              {list.map((f) => (
                <details key={f.id}>
                  <summary><span><strong>{f.issue}</strong><small>{MEANING[f.category]}, line {f.line}{f.alsoAt ? ` and ${f.alsoAt.length} more` : ""}</small></span></summary>
                  <div>
                    <p>{f.explanation}</p>
                    <p><strong>What to do.</strong> {f.recommendation}</p>
                    {f.after ? (
                      <div className="fix"><div><span>Now</span><pre tabIndex={0}><code>{f.before}</code></pre></div><div><span>Suggested<CopyAction text={f.after}>Copy</CopyAction></span><pre tabIndex={0}><code>{f.after}</code></pre></div></div>
                    ) : <pre tabIndex={0}><code>{f.evidence}</code></pre>}
                    <p className="soft">
                      Severity: {f.severity}. How sure: {f.confidence}. Principle: <Link href={`/design/principles/${f.principle}`}>{f.principle.replace(/-/g, " ")}</Link>.{" "}
                      {f.component && <>Could help: <Link href={`/components/${f.component}`}>{f.component.replace(/-/g, " ")}</Link>. </>}
                      Source: {f.reference.url ? <a href={f.reference.url}>{f.reference.title}</a> : f.reference.title}
                    </p>
                  </div>
                </details>
              ))}
            </div>
            {result.strengths.length > 0 && <><h3>What it does well</h3><ul>{result.strengths.map((s) => <li key={s}>{s}</li>)}</ul></>}
            <h3>What this can't tell</h3><ul>{result.limits.map((l) => <li key={l}>{l}</li>)}</ul>
          </>
        )}
      </div>
    </div>
  );
}

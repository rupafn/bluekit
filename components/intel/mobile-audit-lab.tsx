"use client";

import { useState } from "react";
import type { MobileAuditResult, MobileSeverity } from "../../packages/bluekit/src/intelligence/mobile/audit/types.ts";
import { CopyAction } from "../../registry/components/action_buttons/copy-action/copy-action";
import { QuietLink as Link } from "../link";
import { MOBILE_SAMPLES } from "./mobile-samples";

const NAMES: Record<MobileSeverity, string> = { critical: "Critical", high: "High", medium: "Medium", low: "Low", suggestion: "Suggestions" };
/** Checks React Native code in the browser, with the checker that agents use. */
export function MobileAuditLab() {
  const [code, setCode] = useState(MOBILE_SAMPLES[0].code), [sample, setSample] = useState(MOBILE_SAMPLES[0].id), [checked, setChecked] = useState(""), [result, setResult] = useState<MobileAuditResult | null>(null), [web, setWeb] = useState(false), [state, setState] = useState<"ready" | "working" | "failed">("ready"), [only, setOnly] = useState<MobileSeverity | "">("");
  async function run(event: React.FormEvent) {
    event.preventDefault(); setState("working");
    try {
      const { auditAny } = await import("../../packages/bluekit/src/intelligence/mobile/route.ts"), r = auditAny({ files: [{ path: "Screen.tsx", content: code }] });
      setResult(r.mobile); setWeb(!r.mobile && !r.web?.unread.length); setChecked(code); setOnly(""); setState("ready");
      if (!r.mobile && r.web?.unread.length) setState("failed");
    } catch { setState("failed"); }
  }
  const list = result?.findings.filter((f) => !only || f.severity === only) ?? [];
  return (
    <div className="lab lab-tall">
      <form className="lab-in" onSubmit={run}>
        <label>Start from<select value={sample} onChange={(e) => { setSample(e.target.value); const s = MOBILE_SAMPLES.find((x) => x.id === e.target.value); if (s) { setCode(s.code); setResult(null); setWeb(false); } }}>{MOBILE_SAMPLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}{sample === "own" && <option value="own">Your own code</option>}</select></label>
        <label>React Native code<textarea className="code-in" spellCheck={false} rows={26} value={code} onChange={(e) => { setCode(e.target.value); setSample("own"); }} /></label>
        <div className="lab-go"><button type="submit" className="go" disabled={!code.trim()} aria-busy={state === "working"}>{state === "working" ? "Checking" : "Check this screen"}</button><p className="soft">{MOBILE_SAMPLES.find((s) => s.id === sample)?.note ?? "It stays in your browser, and it's never run."}</p></div>
        {state === "failed" && <p className="bad" role="alert">That code couldn't be read. Look for a missing bracket or tag, then try again.</p>}
      </form>
      <div className="lab-out" aria-live="polite">
        {web ? <div className="nothing"><p>This looks like code for the web. <Link href="/design/audit">Check it with the web audit</Link>.</p></div> : !result ? <div className="nothing"><p>Choose a sample or paste a screen, then check it. Results show up here.</p></div> : (
          <>
            <h2>{result.findings.length ? `${result.findings.length} ${result.findings.length === 1 ? "finding" : "findings"}` : "Nothing to fix in the code"}</h2>
            {checked !== code && <p className="soft">You've changed the code since this check.</p>}
            {result.findings.length > 1 && <div className="starts" role="group" aria-label="Show"><button type="button" className="plain" aria-pressed={!only} onClick={() => setOnly("")}>All {result.findings.length}</button>{(Object.keys(NAMES) as MobileSeverity[]).filter((s) => result.severities[s]).map((s) => <button key={s} type="button" className="plain" aria-pressed={only === s} onClick={() => setOnly(s)}>{NAMES[s]} {result.severities[s]}</button>)}</div>}
            <div className="findings">
              {list.map((f) => (
                <details key={f.id}>
                  <summary><span><strong>{f.issue}</strong><small>{NAMES[f.severity].replace(/s$/, "")}, line {f.line}{f.alsoAt ? ` and ${f.alsoAt.length} more` : ""}{f.platforms.length === 1 ? `, ${f.platforms[0] === "ios" ? "iOS" : "Android"} only` : ""}</small></span></summary>
                  <div>
                    <p>{f.explanation}</p><p><strong>What to do.</strong> {f.recommendation}</p>
                    {f.after ? <div className="fix"><div><span>Now</span><pre tabIndex={0}><code>{f.before}</code></pre></div><div><span>Suggested<CopyAction text={f.after}>Copy</CopyAction></span><pre tabIndex={0}><code>{f.after}</code></pre></div></div> : f.evidence && <pre tabIndex={0}><code>{f.evidence}</code></pre>}
                    {f.how && <p><strong>On a device.</strong> {f.how}</p>}
                    <p className="soft">How sure: {f.confidence}. Kind of support: {f.evidenceType}. Principle: <Link href={`/design/mobile/principles#${f.principle}`}>{f.principle.replace(/-/g, " ")}</Link>. Source: {f.reference.url ? <a href={f.reference.url}>{f.reference.title}</a> : f.reference.title}</p>
                  </div>
                </details>
              ))}
            </div>
            {result.unresolved.length > 0 && <><h3>What it couldn't work out</h3><ul>{result.unresolved.map((u) => <li key={u.what}>{u.what}, {u.places} {u.places === 1 ? "place" : "places"}. For example line {u.example.line}: <code>{u.example.code}</code></li>)}</ul></>}
            {result.strengths.length > 0 && <><h3>What it does well</h3><ul>{result.strengths.map((s) => <li key={s}>{s}</li>)}</ul></>}
            <h3>What code can't tell</h3><ul>{result.limits.slice(0, 3).map((l) => <li key={l}>{l}</li>)}</ul>
          </>
        )}
      </div>
    </div>
  );
}

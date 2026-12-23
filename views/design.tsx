import { QuietLink as Link } from "../components/link";
import { Code } from "../components/code";
import { DEMO_IDS } from "../components/intel/demo-ids";
import { AuditLab, DirectionLab, PrincipleDemo, PrincipleList, RecommendLab } from "../components/intel/labs";
import { auditUi } from "../packages/bluekit/src/intelligence/design/audit/audit.ts";
import { principles, principleById } from "../packages/bluekit/src/intelligence/design/principles.ts";
import { referenceById, references } from "../packages/bluekit/src/intelligence/design/references.ts";
import { VISUAL_REVIEW } from "../packages/bluekit/src/intelligence/design/review.ts";
import { RULES, type RuleId } from "../packages/bluekit/src/intelligence/design/audit/rules.ts";
import { EVIDENCE, PRINCIPLE_CATEGORIES } from "../packages/bluekit/src/intelligence/design/types.ts";
import { kinds, type KindId } from "../registry/kinds";
import { Ask } from "./docs";
import { Intel } from "./intel";

const List = ({ of }: { of: string[] }) => <ul>{of.map((l) => <li key={l}>{l}</li>)}</ul>;
const STATUS = { verified: "Verified", "partly-verified": "Partly verified", "needs-verification": "Not verified" } as const;

export function DesignHome() {
  return (
    <Intel set="design" here="/design" title="Design intelligence" lead="Your coding agent can write a page in seconds. BlueKit helps it decide what the page should be, and checks what it made."
      sections={[["what-it-does", "What it does"], ["just-ask", "Just ask"], ["always-on", "Make it a habit"], ["on-the-page", "Look at the real page"], ["honest-limits", "What it can't do"]]}>
      <h2 id="what-it-does">What it does</h2>
      <ul className="ways">
        <li><h2><Link href="/design/directions">Choose a direction</Link></h2><p>Layout, density, type and colour roles that fit the product and the people. A clinic and a code tool get different answers.</p></li>
        <li><h2><Link href="/design/recommendations">Find the right components</Link></h2><p>What suits the task, how to put it together, and what BlueKit doesn't have.</p></li>
        <li><h2><Link href="/design/audit">Check the code</Link></h2><p>{Object.keys(RULES).length} rules for accessibility, usability and consistency. Each finding shows the line, the evidence and a fix.</p></li>
        <li><h2><Link href="/design/mobile">Design for phones</Link></h2><p>For React Native and Expo: directions for 22 kinds of app, a theme with checked contrast, and an audit that reads native code.</p></li>
        <li><h2><Link href="/design/principles">Look up the reason</Link></h2><p>{principles.length} principles, with how strong the evidence is and where each one stops being useful.</p></li>
      </ul>
      <h2 id="just-ask">Just ask</h2>
      <p>First <Link href="/docs/agents">connect BlueKit to your agent</Link>. Then use your own words. You don't need to know the names of tools.</p>
      <Ask>Build a responsive account settings page. People need to edit their details, change their password and manage notifications.</Ask>
      <Ask>Improve my dashboard without changing what it does. Show me the plan first.</Ask>
      <Ask>Review this page. If it's already good, say so.</Ask>
      <h2 id="always-on">Make it a habit</h2>
      <p>Connecting BlueKit lets your agent use it. Your agent still decides when to. Add a few lines to its instructions, and it will use BlueKit more often. Add them to the file you have. Don't replace it.</p>
      <Code tabs={[
        { name: "CLAUDE.md", code: RULES_TEXT }, { name: "AGENTS.md (Codex and others)", code: RULES_TEXT },
        { name: "Cursor rule", code: `---\ndescription: How to design and organise the interface\nglobs: ["**/*.tsx", "**/*.jsx"]\nalwaysApply: false\n---\n\n${RULES_TEXT}` },
      ]} />
      <p>For Cursor, save it as <code>.cursor/rules/bluekit.mdc</code>.</p>
      <h2 id="on-the-page">Look at the real page</h2>
      <p>Code can't show how a page looks. If your agent has a browser, BlueKit gives it this list. If it doesn't, it should tell you what it couldn't check.</p>
      <dl className="notes">{VISUAL_REVIEW.look.map((l) => <div key={l.check}><dt>{l.check}</dt><dd>{l.how}</dd></div>)}</dl>
      <h2 id="honest-limits">What it can't do</h2>
      <List of={["It doesn't give your design a score. A number would hide what matters.", "It can't tell from code whether a page is beautiful, or how hard it is to think about.", "It doesn't replace testing with people, including people who use assistive technology.", "It works from fixed rules and data on your computer. There's no extra AI service, account or key."]} />
    </Intel>
  );
}
export const RULES_TEXT = `When you build or change a page:
- Use the project's own fonts, colours, tokens and components first.
- Ask BlueKit for a design direction and components before a new page.
- Audit the files with BlueKit when you finish, and fix confirmed issues.
- Say what you checked in a browser, and what you couldn't.

When you organise files:
- Ask BlueKit to analyse the project first. Keeping it as it is can be the answer.
- Show me the exact plan, and wait for my yes before you move anything.`;

export function Principles() {
  return (
    <Intel set="design" here="/design/principles" title="Design principles" lead="What each idea says, how well it's supported, and when it doesn't apply.">
      <PrincipleList categories={PRINCIPLE_CATEGORIES} evidence={EVIDENCE} rows={principles.map(({ id, name, category, evidence, summary, tags }) => ({ id, name, category, evidence, summary, words: `${name} ${summary} ${tags.join(" ")} ${PRINCIPLE_CATEGORIES[category]}`.toLowerCase() }))} />
      <h2>What the support means</h2>
      <dl className="notes">{Object.values(EVIDENCE).map((e) => <div key={e.label}><dt>{e.label}</dt><dd>{e.meaning}</dd></div>)}</dl>
    </Intel>
  );
}

export function PrinciplePage({ id }: { id: string }) {
  const p = principleById(id)!, at = principles.indexOf(p);
  return (
    <Intel set="design" here="/design/principles" title={p.name} lead={p.summary}
      sections={[["in-practice", "In practice"], ...(DEMO_IDS.includes(id) ? [["see-it", "See it"] as const] : []), ["in-code", "In code"], ["where-it-helps", "Where it helps"], ["limits", "Limits"], ["background", "Background"], ["used-by", "Components"], ["sources", "Sources"]]}>
      <p className="support"><strong>{EVIDENCE[p.evidence].label}.</strong> {EVIDENCE[p.evidence].meaning}</p>
      <h2 id="in-practice">In practice</h2>
      <p>{p.application}</p>
      <div className="do-dont"><div><h3>Do</h3><List of={p.recommended} /></div><div><h3>Avoid</h3><List of={p.discouraged} /></div></div>
      {DEMO_IDS.includes(id) && <><h2 id="see-it">See it</h2><PrincipleDemo id={id} /></>}
      <h2 id="in-code">In code</h2>
      <Code tabs={[{ name: "Better", code: p.good.code }, { name: "Worse", code: p.poor.code }]} />
      <p>Better: {p.good.note} Worse: {p.poor.note}</p>
      <h2 id="where-it-helps">Where it helps</h2><List of={p.contexts} />
      <h2 id="limits">Limits</h2><List of={p.limitations} />
      <h3>When to ignore it</h3><List of={p.exceptions} />
      <h2 id="background">Background</h2><p>{p.explanation}</p>
      <h2 id="used-by">Components</h2>
      <p className="inline-links">{p.components.map((c) => <Link key={c} href={`/components/${c}`}>{kinds[c as KindId].title}</Link>)}</p>
      {p.auditRules.length > 0 && <p>The <Link href="/design/audit">UI audit</Link> looks for: {p.auditRules.map((r) => RULES[r as RuleId].title.toLowerCase()).join(", ")}.</p>}
      <h2 id="sources">Sources</h2>
      <Sources ids={p.references} />
      <p className="next">{principles[at - 1] && <Link href={`/design/principles/${principles[at - 1].id}`}>Previous: {principles[at - 1].name}</Link>}{principles[at + 1] && <Link href={`/design/principles/${principles[at + 1].id}`}>Next: {principles[at + 1].name}</Link>}</p>
    </Intel>
  );
}
export function Sources({ ids }: { ids: string[] }) {
  return <ul className="sources">{ids.map((id) => { const r = referenceById(id)!; return <li key={id}>{r.authors} ({r.year}). {r.url ? <a href={r.url}>{r.title}</a> : <cite>{r.title}</cite>}. {r.source}.{r.status !== "verified" && <small> {STATUS[r.status]}. {r.note}</small>}</li>; })}</ul>;
}

export function Directions() {
  return <Intel wide set="design" here="/design/directions" title="Design directions" lead="Describe the product and the people. You get a starting point for how it should look and work. These are design judgements, not rules."><DirectionLab /></Intel>;
}
export function Recommendations() {
  return <Intel wide set="design" here="/design/recommendations" title="Component recommendations" lead="Say what people need to do. BlueKit suggests components it really has, and tells you what's missing."><RecommendLab /></Intel>;
}
export function Audit() {
  return (
    <Intel wide set="design" here="/design/audit" title="UI audit" lead="Paste a React component and check it. This is the same checker your agent uses. Your code stays in your browser, and it's never run.">
      <AuditLab />
      <h2>What it looks for</h2>
      <dl className="props">{Object.entries(RULES).map(([id, r]) => <div key={id}><dt>{r.title}</dt><dd>{r.recommendation} <span className="soft">{{ confirmed: "Usually a confirmed issue.", usability: "A possible concern.", manual: "Needs a look by hand.", visual: "About looks, not accessibility." }[r.category]}</span></dd></div>)}</dl>
    </Intel>
  );
}

const PAIRS: { id: string; title: string; why: string; principles: string[]; before: string; after: string; poor: React.ReactNode; good: React.ReactNode; kept: string }[] = [
  {
    id: "orders", title: "A list of orders", why: "Every order was in its own box, inside another box. As a table, people can run down a column and compare.", principles: ["common-region", "continuity"], kept: "The same orders, the same data and the same link to each one.",
    before: `<div className="rounded-xl border p-6">\n  {orders.map((o) => (\n    <div key={o.id} className="rounded-lg border shadow p-4" onClick={() => open(o.id)}>\n      <p>{o.name}</p>\n      <p>{o.total}</p>\n    </div>\n  ))}\n</div>`,
    after: `<Table\n  caption="Orders this week"\n  columns={[{ key: "name", label: "Customer" }, { key: "total", label: "Total", number: true }]}\n  rows={orders.map((o) => ({ name: <a href={\`/orders/\${o.id}\`}>{o.name}</a>, total: o.total }))}\n/>`,
    poor: <div className="demo-box">{[["Mei Tan", "$48.00"], ["Omar Aziz", "$1,110.00"]].map(([a, b]) => <div key={a} className="demo-box"><p>{a}</p><p>{b}</p></div>)}</div>,
    good: <div className="demo-lines"><strong>Orders this week</strong>{[["Mei Tan", "$48.00"], ["Omar Aziz", "$1,110.00"], ["Lena Koch", "$36.50"]].map(([a, b]) => <div key={a}><u className="demo-link">{a}</u><span>{b}</span></div>)}</div>,
  },
  {
    id: "form", title: "A sign-up form", why: "The labels went away as soon as people typed, and two buttons looked equally important. One of them cleared the form.", principles: ["recognition-over-recall", "visual-hierarchy", "error-prevention"], kept: "The same fields, names and address the form sends to.",
    before: `<form action="/join">\n  <input name="email" placeholder="Email" />\n  <input name="password" type="password" placeholder="Password" />\n  <button className="bg-blue-600 text-white">Join</button>\n  <button className="bg-blue-600 text-white" onClick={clear}>Clear</button>\n</form>`,
    after: `<form action="/join">\n  <BasicInput label="Email" name="email" type="email" autoComplete="email" />\n  <PasswordField label="Password" name="password" autoComplete="new-password" hint="At least 12 characters." />\n  <SolidButton type="submit">Join the studio</SolidButton>\n</form>`,
    poor: <div style={{ display: "grid", gap: 10 }}><i className="demo-field">mei@example.com</i><i className="demo-field">•••••••••</i><div className="demo-row"><span className="demo-fill">Join</span><span className="demo-fill">Clear</span></div></div>,
    good: <div style={{ display: "grid", gap: 14 }}><div style={{ display: "grid", gap: 4 }}><span>Email</span><i className="demo-field">mei@example.com</i></div><div style={{ display: "grid", gap: 4 }}><span>Password</span><i className="demo-field">•••••••••</i><small>At least 12 characters.</small></div><div><span className="demo-fill">Join the studio</span></div></div>,
  },
  {
    id: "delete", title: "Removing a class", why: "The icon had no name, was too small to hit, and deleted without asking. Now it says what it does and what will happen.", principles: ["wcag", "error-prevention", "feedback"], kept: "The same request to delete, called at the same point.",
    before: `<button className="h-4 w-4" onClick={async () => { await fetch(url, { method: "DELETE" }); }}>\n  <svg />\n</button>`,
    after: `<OutlineButton onClick={() => setAsking(true)}>Delete class</OutlineButton>\n<ConfirmDialog\n  open={asking}\n  onClose={() => setAsking(false)}\n  onConfirm={() => fetch(url, { method: "DELETE" })}\n  title="Delete this class?"\n  confirmText="Delete class"\n  danger\n>\n  Six people have booked. They'll get a refund.\n</ConfirmDialog>`,
    poor: <div className="demo-lines"><div>Saturday pottery<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 4h10M6 4V2.5h4V4M4.5 4l.5 9.5h6l.5-9.5" /></svg></div></div>,
    good: <div className="demo-box"><p><strong>Delete this class?</strong></p><p>Six people have booked. They'll get a refund.</p><div className="demo-row"><span>Cancel</span><span className="demo-fill" style={{ background: "#B4231A" }}>Delete class</span></div></div>,
  },
];
export function Examples() {
  const wrap = (jsx: string) => auditUi({ files: [{ path: "Example.tsx", content: `export function Example({ orders, open, clear, url, asking, setAsking }) { return <main>${jsx}</main>; }` }] }).findings.length;
  return (
    <Intel set="design" here="/design/examples" title="Before and after" lead="Small changes to pages that already work. What they do stays the same. The people and numbers are sample data." sections={PAIRS.map((p) => [p.id, p.title] as const)}>
      {PAIRS.map((p) => (
        <section key={p.id}>
          <h2 id={p.id}>{p.title}</h2>
          <p>{p.why}</p>
          <div className="pair"><figure><div className="demo">{p.poor}</div><figcaption>Before. The audit finds {wrap(p.before)}.</figcaption></figure><figure><div className="demo">{p.good}</div><figcaption>After. The audit finds {wrap(p.after) || "nothing"}.</figcaption></figure></div>
          <Code tabs={[{ name: "Before", code: p.before }, { name: "After", code: p.after }]} />
          <p><strong>What stayed.</strong> {p.kept}</p>
          <p>Reasons: <span className="inline-links">{p.principles.map((id) => <Link key={id} href={`/design/principles/${id}`}>{principleById(id)!.name}</Link>)}</span></p>
        </section>
      ))}
    </Intel>
  );
}

export function References() {
  const open = references.filter((r) => r.status !== "verified");
  return (
    <Intel set="design" here="/design/references" title="Research references" lead={`Every source behind the principles. ${references.length - open.length} of ${references.length} are verified, which means their details matched a publisher, an index or the W3C.`} sections={[["check-first", "Check before you cite"], ["all-sources", "All sources"]]}>
      <h2 id="check-first">Check before you cite</h2>
      <p>Something about these hasn't been confirmed yet.</p>
      <dl className="notes">{open.map((r) => <div key={r.id}><dt>{r.url ? <a href={r.url}>{r.title}</a> : r.title}</dt><dd>{r.note}</dd></div>)}</dl>
      <h2 id="all-sources">All sources</h2>
      <Sources ids={references.map((r) => r.id)} />
      <p>Found a mistake? The list is in <code>packages/bluekit/src/intelligence/design/references.ts</code>.</p>
    </Intel>
  );
}

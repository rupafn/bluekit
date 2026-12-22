"use client";
// Small working examples for the principles that are easier to see than to read.
import { useRef, useState, type ReactNode } from "react";
import { StatusAction } from "../../registry/components/action_buttons/status-action/status-action";
import { BareButton } from "../../registry/components/buttons/bare-button/bare-button";
import { SolidButton } from "../../registry/components/buttons/solid-button/solid-button";
import { Steps } from "../../registry/components/navigation/steps/steps";
import { SplitButton } from "../../registry/components/actions/split-button/split-button";
import { Checkbox } from "../../registry/components/forms/checkbox/checkbox";

const nothing = () => {};
const wait = () => new Promise((done) => setTimeout(done, 1300));

function Targets() {
  const [at, setAt] = useState(0);
  const [times, setTimes] = useState<{ small: number[]; large: number[] }>({ small: [], large: [] });
  const last = useRef(0);
  const large = at % 2 === 1, spot = (at * 37) % 70;
  const average = (list: number[]) => (list.length ? `${Math.round(list.reduce((a, b) => a + b, 0) / list.length)} ms` : "no tries yet");
  function hit() {
    const now = performance.now();
    if (at > 0) setTimes((t) => (large ? { ...t, large: [...t.large, now - last.current] } : { ...t, small: [...t.small, now - last.current] }));
    last.current = now;
    setAt(at + 1);
  }
  return (
    <div className="targets">
      <p>Press the button each time it moves. It changes size.</p>
      <div><button type="button" onClick={hit} aria-label={large ? "Large target" : "Small target"} style={{ left: `${spot + (large ? 0 : 8)}%`, width: large ? 84 : 26, height: large ? 44 : 26 }} /></div>
      <dl><div><dt>Small</dt><dd>{average(times.small)}</dd></div><div><dt>Large</dt><dd>{average(times.large)}</dd></div></dl>
      <p className="demo-note">Your times are only a demonstration. A few tries on one screen don't prove anything.</p>
    </div>
  );
}
const Field = ({ label, gap }: { label: string; gap: number }) => <div style={{ display: "grid", gap }}><span>{label}</span><i className="demo-field" /></div>;
const filled = { background: "#18181B", color: "#FFF", border: 0, borderRadius: 8, padding: "9px 15px", font: "inherit", fontWeight: 550 } as const;

export const DEMOS: Record<string, { poor?: ReactNode; good?: ReactNode; whole?: ReactNode }> = {
  "fitts-law": { whole: <Targets /> },
  "hick-hyman-law": { poor: <div className="demo-row">{["Publish", "Save as draft", "Schedule", "Preview"].map((l) => <span key={l} style={filled}>{l}</span>)}</div>, good: <SplitButton options={[{ label: "Save as draft", onChoose: nothing }, { label: "Schedule", onChoose: nothing }, { label: "Preview", onChoose: nothing }]}>Publish</SplitButton> },
  "millers-law": { poor: <p className="demo-code">KTR482916</p>, good: <p className="demo-code">KTR 482 916</p> },
  "recognition-over-recall": { poor: <i className="demo-field">Singapore</i>, good: <div style={{ display: "grid", gap: 4 }}><span>City of birth</span><i className="demo-field">Singapore</i></div> },
  "progressive-disclosure": { poor: <details><summary>More</summary><p>A different address for the invoice.</p></details>, good: <details><summary>Invoice address</summary><p>A different address for the invoice.</p></details> },
  proximity: { poor: <div style={{ display: "grid", gap: 14 }}><span>Name</span><i className="demo-field" /><span>Email</span><i className="demo-field" /></div>, good: <div style={{ display: "grid", gap: 22 }}><Field label="Name" gap={5} /><Field label="Email" gap={5} /></div> },
  similarity: { poor: <p>Read the <u className="demo-link">refund rules</u> or <span className="demo-link" style={{ color: "inherit" }}>write to us</span>.</p>, good: <p>Read the <u className="demo-link">refund rules</u> or <u className="demo-link">write to us</u>.</p> },
  "common-region": { poor: <div className="demo-box"><div className="demo-box">Pottery, 16 Jan</div><div className="demo-box">Weaving, 24 Jan</div></div>, good: <div className="demo-lines"><div>Pottery<span>16 Jan</span></div><div>Weaving<span>24 Jan</span></div></div> },
  continuity: { poor: <div className="demo-lines" style={{ textAlign: "center" }}><p>$48.00</p><p>$1,110.00</p><p>$36.50</p></div>, good: <div className="demo-lines" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}><p>$48.00</p><p>$1,110.00</p><p>$36.50</p></div> },
  "figure-ground": { poor: <div className="demo-layer"><p>Saturday pottery, two hours at the wheel with clay and firing included. Collect your bowl after two weeks.</p><div style={{ background: "#FFFFFF66" }}>Edit your booking</div></div>, good: <div className="demo-layer"><p>Saturday pottery, two hours at the wheel with clay and firing included. Collect your bowl after two weeks.</p><i /><div style={{ background: "#FFF", boxShadow: "0 8px 24px #0004" }}>Edit your booking</div></div> },
  "visual-hierarchy": { poor: <div className="demo-row"><span style={filled}>Save changes</span><span style={filled}>Cancel</span></div>, good: <div className="demo-row"><SolidButton>Save changes</SolidButton><BareButton>Cancel</BareButton></div> },
  feedback: { poor: <SolidButton onClick={nothing}>Save changes</SolidButton>, good: <StatusAction onAction={wait}>Save changes</StatusAction> },
  "affordances-signifiers": { poor: <span>Show details</span>, good: <SolidButton>Show details</SolidButton> },
  "error-prevention": { poor: <div className="demo-box"><p>Are you sure?</p><div className="demo-row"><span style={filled}>No</span><span style={filled}>Yes</span></div></div>, good: <div className="demo-box"><p><strong>Delete this class?</strong></p><p>Six people have booked. They'll get a refund.</p><div className="demo-row"><BareButton>Keep it</BareButton><span style={{ ...filled, background: "#B4231A" }}>Delete class</span></div></div> },
  "goal-gradient": { poor: <p>You're 87% awesome!</p>, good: <Steps current={2} steps={[{ title: "Details" }, { title: "Payment" }, { title: "Confirm" }]} /> },
  "choice-architecture": { poor: <Checkbox label="Add insurance for $12" defaultChecked />, good: <Checkbox label="Add insurance for $12" hint="Covers a cancelled class. Not needed to book." /> },
  "peak-end": { poor: <h4>Success!</h4>, good: <div><h4>You're booked for Saturday at 10am</h4><p>Bring an apron. We've emailed the address.</p></div> },
};

export function PrincipleDemo({ id }: { id: string }) {
  const demo = DEMOS[id];
  if (!demo) return null;
  if (demo.whole) return <div className="demo">{demo.whole}</div>;
  return <div className="pair"><figure><div className="demo">{demo.poor}</div><figcaption>Harder to use</figcaption></figure><figure><div className="demo">{demo.good}</div><figcaption>Easier to use</figcaption></figure></div>;
}

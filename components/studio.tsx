"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import library from "../packages/bluekit/src/library.json";
import { applyStyles, checkLine, PROPERTIES, withAlign } from "../packages/bluekit/src/styles.ts";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { itemById, itemsOf, type Tone, type Words } from "../registry";
import { isSwap, kinds, type KindId, type SwapId } from "../registry/kinds";
import { Code } from "./code";
import { useSite } from "./site-code";

const RULES = PROPERTIES;
type Slot = { id: string; styles: Record<string, string>; words: Words };
const start = (id: string, words?: Words): Slot => ({ id, styles: {}, words: words ?? itemById(id).sample });
const TONES: [Tone, string][] = [["info", "Info"], ["success", "Success"], ["warning", "Warning"], ["error", "Error"]];
const STATES: [Words["state"], string][] = [[undefined, "Normal"], ["error", "Error"], ["off", "Turned off"]];
const source = (id: string) => library.components.find((c) => c.id === id)!;

/** The live preview with the side panel. Shows one kind of component, or a small app with all three. */
export function Studio({ kind, children }: { kind?: KindId; children?: ReactNode }) {
  /** General components have one style, so there's nothing to choose between. */
  const single = Boolean(kind && !isSwap(kind));
  const [slots, setSlots] = useState<Partial<Record<KindId, Slot>>>(kind && single ? { [kind]: start(kind) } : {
    button: start("outline-button", kind ? undefined : { label: "Invite a friend" }),
    "action-button": start("status-action", kind ? undefined : { label: "Book a place" }),
    alert: start("note-alert"),
    input: start("basic-input", kind ? undefined : { label: "Email for your ticket", body: "you@example.com" }),
  });
  const [picked, setPicked] = useState<KindId>(kind ?? "button");
  const [pane, setPane] = useState<"swap" | "adjust">(single ? "adjust" : "swap");
  const origin = useSite();
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  // Popovers and menus close when you click away. Clicks in the panel don't count, so you can watch them change.
  useEffect(() => {
    const node = panel.current;
    const stay = (event: Event) => event.stopPropagation();
    node?.addEventListener("focusin", stay);
    node?.addEventListener("pointerdown", stay);
    return () => { node?.removeEventListener("focusin", stay); node?.removeEventListener("pointerdown", stay); };
  }, []);

  const slot = slots[picked]!;
  const item = itemById(slot.id);
  const { className, css, tsx, jsx } = source(slot.id);
  const update = (change: Partial<Slot>) => setSlots((all) => ({ ...all, [picked]: { ...all[picked]!, ...change } }));

  const edited = Object.values(slots).map((s) => {
    const own = source(s.id);
    return Object.keys(s.styles).length ? `:where(.stage) .${own.className} {${Object.entries(withAlign(own.css, s.styles)).map(([p, v]) => `${p}: ${v};`).join(" ")}}` : "";
  }).join("\n");

  const place = (id: KindId) => {
    const { id: style, words } = slots[id]!;
    const current = itemById(style);
    return (
      <div className="spot" data-kind={id} data-picked={picked === id || undefined} data-name={current.name === kinds[id].title ? current.name : `${kinds[id].title}: ${current.name}`} data-modal={current.modal || undefined} style={single ? { width: current.width } : undefined} onPointerDownCapture={() => setPicked(id)} onFocusCapture={() => setPicked(id)}>
        <div key={current.id}>{current.render(words)}</div>
        {current.modal && <div className="still" inert>{current.still?.(words)}</div>}
      </div>
    );
  };

  const query = Object.keys(slot.styles).length ? `?styles=${encodeURIComponent(JSON.stringify(slot.styles))}` : "";
  const install = `npx shadcn@latest add "${origin}/r/${slot.id}.json${query}"`;
  return (
    <>
      {kind && (
        <div className="install-line">
          <code tabIndex={0} aria-label="Install command">{install}</code>
          <CopyAction key={install} text={install}>Copy</CopyAction>
        </div>
      )}
      <div className="studio" id={kind ? "try-it" : undefined}>
        <div className="stage" ref={stage} data-single={kind ? "" : undefined}>
          <style>{edited}</style>
          {kind ? place(kind) : (
            <div className="scene">
              {place("alert")}
              <h3>Saturday pottery class</h3>
              <p>Two hours at the wheel, with clay, glaze and firing included. Collect your bowl two weeks later.</p>
              <dl><div><dt>When</dt><dd>Saturday 16 January, 10am</dd></div><div><dt>Where</dt><dd>Mill Lane Studio</dd></div><div><dt>Price</dt><dd>$48</dd></div></dl>
              {place("input")}
              <div className="scene-row">{place("action-button")}{place("button")}</div>
            </div>
          )}
        </div>

        <aside className="tune" aria-label="Side panel" ref={panel}>
          {!kind && <p className="tune-title">{kinds[picked].title}</p>}
          {single ? <p className="tune-title">Adjust</p> : <div className="seg" role="group" aria-label="What to change">
            <button type="button" aria-pressed={pane === "swap"} onClick={() => setPane("swap")}>{kind ? "Styles" : "Replace"}</button>
            <button type="button" aria-pressed={pane === "adjust"} onClick={() => setPane("adjust")}>Adjust</button>
          </div>}
          <div className="tune-body">
            {pane === "swap" ? (
              <>
                {picked === "alert" && (
                  <div className="seg tones" role="group" aria-label="Tone">
                    {TONES.map(([tone, label]) => <button key={tone} type="button" aria-pressed={(slot.words.tone ?? "info") === tone} onClick={() => update({ words: { ...slot.words, tone } })}>{label}</button>)}
                  </div>
                )}
                {picked === "input" && (
                  <div className="seg tones" role="group" aria-label="State">
                    {STATES.map(([state, label]) => <button key={label} type="button" aria-pressed={slot.words.state === state} onClick={() => update({ words: { ...slot.words, state } })}>{label}</button>)}
                  </div>
                )}
                <div className="tiles" data-wide={picked === "alert" || picked === "input" || undefined}>
                  {itemsOf(picked as SwapId).map((option) => (
                    <Tile key={option.id} name={option.name} note={option.note} on={option.id === slot.id}
                      onPick={() => update({ id: option.id, styles: {}, words: kind === "input" ? { ...option.sample, state: slot.words.state } : { ...slot.words, label: picked === "action-button" ? option.sample.label : slot.words.label } })}>
                      {option.render(picked === "input" ? { ...option.sample, bare: true } : picked === "alert" ? { label: slot.words.label, tone: slot.words.tone } : picked === "action-button" ? option.sample : slot.words)}
                    </Tile>
                  ))}
                </div>
              </>
            ) : (
              <>
                {item.tip && <p className="tip">{item.tip}</p>}
                <Adjust key={slot.id} label={!item.sample.label ? null : kinds[picked].group === "forms" ? "Label" : "Text"} canMoveText={/display: inline-flex;/.test(css)} stage={stage} className={className} slot={slot} onChange={update} />
              </>
            )}
          </div>
        </aside>
      </div>
      {children}
      {kind && (
        <>
          <section className="after" id="add-it">
            <h2>How to install</h2>
            <p>Add this component with the shadcn CLI, or copy the source. </p>
            <Code key={slot.id} tabs={[
              { name: "Install", code: install },
              { name: `${slot.id}.tsx`, code: tsx },
              { name: `${slot.id}.jsx`, code: jsx },
              { name: `${slot.id}.css`, code: applyStyles(css, className, slot.styles) },
            ]} />
          </section>
          <section className="after" id="use-it">
            <h2>How to use</h2>
            <Code tabs={[{ name: single ? item.name : `${item.name} ${kinds[picked].one}`, code: `import { ${name(slot.id)} } from "@/components/bluekit/${slot.id}";\n\n${item.usage(slot.words)}` }]} />
          </section>
        </>
      )}
    </>
  );
}
const name = (id: string) => id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

export function Tile({ name, note, on, onPick, children }: { name: string; note: string; on?: boolean; onPick: () => void; children: ReactNode }) {
  return (
    <div className="tile" data-on={on || undefined}>
      <div className="tile-show" inert>{children}</div>
      <p>{name}</p>
      <button type="button" aria-label={`${name}. ${note}`} aria-pressed={Boolean(on)} title={note} onClick={onPick} />
    </div>
  );
}

/* ---------- Adjust ---------- */

const toHex = (value: string) => {
  const m = value.match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/);
  if (!m) return value;
  return m[4] === "0" ? "transparent" : "#" + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
};

function Adjust({ label, canMoveText, stage, className, slot, onChange }: { label: string | null; canMoveText: boolean; stage: React.RefObject<HTMLDivElement | null>; className: string; slot: Slot; onChange: (change: Partial<Slot>) => void }) {
  const [now, setNow] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const lines = [...new Set([...Object.keys(RULES).filter((p) => RULES[p].main), ...Object.keys(slot.styles)])];
  const listed = lines.join();
  useEffect(() => {
    const node = stage.current?.querySelector(`.${className}`);
    if (!node) return;
    const style = getComputedStyle(node);
    setNow(Object.fromEntries(listed.split(",").map((p) => [p, toHex(style.getPropertyValue(p))])));
  }, [stage, className, listed, slot.styles]);

  const set = (property: string, value: string | null) => {
    const next = { ...slot.styles };
    if (value === null) delete next[property]; else next[property] = value;
    onChange({ styles: next });
  };
  function add(event: React.FormEvent) {
    event.preventDefault();
    const m = text.trim().replace(/;$/, "").match(/^([a-z-]+)\s*:\s*(.+)$/i);
    const trouble = m ? check(m[1].toLowerCase(), m[2]) : "Write it like margin-left: 10px";
    setProblem(trouble);
    if (m && !trouble) { set(m[1].toLowerCase(), m[2]); setText(""); }
  }
  return (
    <>
      {label && <label className="word"><span>{label}</span><input id="tune-text" type="text" value={slot.words.label} onChange={(e) => onChange({ words: { ...slot.words, label: e.target.value } })} /></label>}
      {slot.words.body !== undefined && <label className="word"><span>{className.endsWith("-input") ? "Placeholder" : "Details"}</span><input id="tune-body" type="text" value={slot.words.body} onChange={(e) => onChange({ words: { ...slot.words, body: e.target.value } })} /></label>}
      <div className="lines">
        {lines.map((p) => RULES[p].type === "align" ? (
          <div className="line" key={p} data-on={p in slot.styles || undefined}>
            <div className="line-row">
              <label id="tune-align">{p}</label>
              <div className="seg aligns" role="group" aria-labelledby="tune-align">
                {["left", "center", "right"].map((side) => (
                  <button key={side} type="button" aria-pressed={(slot.styles[p] ?? (now[p] ?? "").replace("start", "left")) === side} onClick={() => set(p, side)}>{side[0].toUpperCase() + side.slice(1)}</button>
                ))}
              </div>
              {p in slot.styles && <button type="button" aria-label={`Reset ${p}`} onClick={() => set(p, null)}>Reset</button>}
            </div>
            {p in slot.styles && !slot.styles.width && canMoveText && <p className="hint">Make the width bigger to see the text move.</p>}
          </div>
        ) : <Line key={p} property={p} value={slot.styles[p] ?? now[p] ?? ""} edited={p in slot.styles} onSet={(v) => set(p, v)} />)}
      </div>
      <form className="add" onSubmit={add}>
        <input id="tune-add" type="text" aria-label="Add a line of CSS" placeholder="margin-left: 10px" value={text} spellCheck={false} onChange={(e) => { setText(e.target.value); setProblem(null); }} />
        <button type="submit">Add</button>
      </form>
      {problem && <p className="bad" role="alert">{problem}</p>}
    </>
  );
}
const check = (property: string, value: string): string | null =>
  checkLine(property, value) ?? (CSS.supports(property, value) ? null : `"${value}" doesn't work for ${property}.`);

function Line({ property, value, edited, onSet }: { property: string; value: string; edited: boolean; onSet: (value: string | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const { type, min = 0, max = 100 } = RULES[property];
  const shown = draft ?? value;
  const problem = draft === null ? null : check(property, draft);
  const id = `tune-${property}`;
  const write = (next: string) => { setDraft(next); if (!check(property, next)) onSet(next); };
  function nudge(event: React.KeyboardEvent) {
    const m = shown.match(/^(-?[\d.]+)px$/);
    if (!m || !/^Arrow(Up|Down)$/.test(event.key)) return;
    event.preventDefault();
    write(`${+(Number(m[1]) + (event.key === "ArrowUp" ? 1 : -1) * (event.shiftKey ? 10 : 1)).toFixed(2)}px`);
  }
  return (
    <div className="line" data-on={edited || undefined}>
      <div className="line-row">
        <label htmlFor={id}>{property}</label>
        {type === "color" && <input type="color" aria-label={`Pick ${property}`} value={/^#[\da-f]{6}$/i.test(shown) ? shown : "#ffffff"} onChange={(e) => { setDraft(null); onSet(e.target.value.toUpperCase()); }} />}
        <input id={id} type="text" spellCheck={false} value={shown} aria-invalid={Boolean(problem)} onKeyDown={nudge} onChange={(e) => write(e.target.value)} onBlur={() => setDraft(null)} />
        {edited && <button type="button" aria-label={`Reset ${property}`} onClick={() => { setDraft(null); onSet(null); }}>Reset</button>}
      </div>
      {type === "px" && <input type="range" aria-label={`${property} slider`} min={min} max={max} value={parseFloat(shown) || 0} onChange={(e) => { setDraft(null); onSet(`${e.target.value}px`); }} />}
      {problem && <p className="bad">{problem}</p>}
    </div>
  );
}

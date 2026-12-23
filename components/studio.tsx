"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { applyStyles, checkLine, PROPERTIES, withAlign } from "../packages/bluekit/src/styles.ts";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { nameOf, STARTS, type Item, type Tone, type Words } from "../registry/item";
import { applyParts, elementOf, isMoment, partsOf, selectorsOf, type Part, type PartStyles } from "../registry/parts";
import type { KindId, SwapId } from "../registry/kinds";
import { Code } from "./code";
import { useSite } from "./site-code";
import { loadSource } from "./source";

const RULES = PROPERTIES;
type Slot = { id: string; styles: Record<string, string>; parts?: PartStyles; words: Words };
export const isSwapKind = (id: KindId): id is SwapId => ["button", "action-button", "alert", "input"].includes(id);
const TONES: [Tone, string][] = [["info", "Info"], ["success", "Success"], ["warning", "Warning"], ["error", "Error"]];
const STATES: [Words["state"], string][] = [[undefined, "Normal"], ["error", "Error"], ["off", "Turned off"]];
const classOf = (id: string) => `bk-${id}`;
export type StudioProps = { /** What it can show. */ items: Item[]; kind?: KindId; /** CSS files it already has. The others load when someone changes that component. */ css?: Record<string, string>; children?: ReactNode; /** Shows the edits as text under the panel, the way an agent gets them. */ report?: (edits: Edit[]) => ReactNode };
/** One thing someone changed. */
export type Edit = { what: string; text: string; swap: string | null; styles: Record<string, string>; parts: PartStyles; words: string | null };

/** The live preview with the side panel. Shows one kind of component, or a small app with all three. */
export function Studio({ items, kind, css: given, children, report }: StudioProps) {
  const itemsOf = (id: KindId) => items.filter((i) => i.kind === id), itemById = (id: string) => items.find((i) => i.id === id)!;
  const start = (id: string, words?: Words, styles: Record<string, string> = {}): Slot => ({ id, styles, words: words ?? itemById(id).sample });
  /** General components have one style, so there's nothing to choose between. */
  const single = Boolean(kind && !isSwapKind(kind));
  const [slots, setSlots] = useState<Partial<Record<KindId, Slot>>>(kind && single ? { [kind]: start(itemsOf(kind)[0].id) } : {
    // The small app opens with one edit already made, so the text under it has something to show.
    button: start(STARTS.button!, kind ? undefined : { label: "Invite a friend" }, kind ? undefined : { "border-radius": "20px" }),
    "action-button": start(STARTS["action-button"]!, kind ? undefined : { label: "Book a place" }),
    alert: start(STARTS.alert!),
    input: start(STARTS.input!, kind ? undefined : { label: "Email for your ticket", body: "you@example.com" }),
  });
  const [picked, setPicked] = useState<KindId>(kind ?? "button");
  /** General components with more than one style, such as the carousel. */
  const several = Boolean(kind && single && itemsOf(kind).length > 1);
  const [pane, setPane] = useState<"swap" | "adjust">(single && !several ? "adjust" : "swap");
  /** The piece being changed, such as a card's title. Null is the whole component. */
  const [chosen, setChosen] = useState<{ id: string; name: string } | null>(null);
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

  const first = useRef(slots).current;
  const edits = report ? Object.entries(slots).flatMap(([id, now]): Edit[] => {
    const from = first[id as KindId]!, parts = now.parts ?? {}, swap = now.id === from.id ? null : now.id, words = now.words.label === from.words.label ? null : now.words.label;
    return swap || words !== null || Object.keys(now.styles).length || Object.keys(parts).length ? [{ what: nameOf[id as KindId].one, text: from.words.label, swap, styles: now.styles, parts, words }] : [];
  }) : [];

  const slot = slots[picked]!;
  const item = itemById(slot.id);
  const className = classOf(slot.id);
  const [files, setFiles] = useState(given ?? {});
  const css = files[slot.id] ?? "";
  // Changing a component needs its CSS. Looking at one doesn't.
  useEffect(() => {
    if (slot.id in files || (!kind && pane !== "adjust")) return;
    let gone = false;
    loadSource(slot.id).then((s) => { if (!gone) setFiles((all) => ({ ...all, [slot.id]: s.css })); }, () => {});
    return () => { gone = true; };
  }, [slot.id, files, kind, pane]);
  const update = (change: Partial<Slot>) => setSlots((all) => ({ ...all, [picked]: { ...all[picked]!, ...change } }));

  const edited = Object.values(slots).map((s) => {
    const own = { id: s.id, className: classOf(s.id), css: files[s.id] ?? "" };
    const write = (selector: string, styles: Record<string, string>, css = "") => Object.keys(styles).length ? `:where(.stage) ${selector} {${Object.entries(withAlign(css, styles)).map(([p, v]) => `${p}: ${v};`).join(" ")}}` : "";
    return [write(`.${own.className}`, s.styles, own.css), ...Object.entries(s.parts ?? {}).flatMap(([name, styles]) => selectorsOf(partsOf(own.id)[name]).map((selector) => write(selector, styles)))].join("\n");
  }).join("\n");
  const pieces = partsOf(slot.id);
  const part = chosen?.id === slot.id ? chosen.name : null;
  const setPart = (name: string | null, id = slot.id) => setChosen(name ? { id, name } : null);
  const present = usePresent(stage, slot.id);
  /** True for looks and parts you can't see in the preview now. */
  const away = (name: string | null) => Boolean(name && (isMoment(name) || (present && !present.includes(name))));
  const marked = part && pane === "adjust" && !isMoment(part) ? selectorsOf(pieces[part]).filter((s) => !/::(?!before|after)/.test(s)).map((s) => `:where(.stage) ${s} {outline: 1.5px dashed var(--blue); outline-offset: -1px;}`).join("\n") : "";

  /** Clicking a piece in the preview picks it. The smallest one wins. */
  const pickPart = (target: EventTarget, id: string) => {
    if (!(target instanceof Element) || !stage.current) return;
    const hits = Object.entries(partsOf(id)).flatMap(([name, value]) => {
      const selector = selectorsOf(value)[0];
      const node = isMoment(name) || selector.includes("::") ? null : target.closest(selector);
      return node && stage.current!.contains(node) ? [{ name, node }] : [];
    });
    const best = hits.reduce<(typeof hits)[number] | null>((a, b) => (!a || a.node.contains(b.node) ? b : a), null);
    const whole = target.closest(`.${classOf(id)}`);
    if (best && !(whole && whole !== best.node && best.node.contains(whole))) setPart(best.name, id);
    else if (whole) setPart(null);
  };

  const place = (id: KindId) => {
    const { id: style, words } = slots[id]!;
    const current = itemById(style);
    return (
      <div className="spot" data-kind={id} data-picked={picked === id || undefined} data-name={current.name === nameOf[id].title ? current.name : `${nameOf[id].title}: ${current.name}`} data-modal={current.modal || undefined} style={single ? { width: current.width } : undefined} onPointerDownCapture={(e) => { setPicked(id); if (pane === "adjust") pickPart(e.target, style); }} onFocusCapture={() => setPicked(id)}>
        <div key={current.id}>{current.render(words)}</div>
        {current.modal && <div className="still" inert>{current.still?.(words)}</div>}
      </div>
    );
  };

  const id = slot.id, more = useMemo(() => ({ tsx: () => loadSource(id).then((s) => s.tsx), jsx: () => loadSource(id).then((s) => s.jsx) }), [id]);
  const changed = (file: string) => applyParts(applyStyles(file, className, slot.styles), slot.id, slot.parts ?? {});
  const changes = { ...(Object.keys(slot.styles).length && { styles: slot.styles }), ...(Object.keys(slot.parts ?? {}).length && { parts: slot.parts }) };
  const query = Object.entries(changes).map(([key, value], i) => `${i ? "&" : "?"}${key}=${encodeURIComponent(JSON.stringify(value))}`).join("");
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
          <style>{edited + marked}</style>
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
          {!kind && <p className="tune-title">{nameOf[picked].title}</p>}
          {single && !several ? <p className="tune-title">Adjust</p> : <div className="seg" role="group" aria-label="What to change">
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
                <div className="tiles" data-wide={picked === "alert" || picked === "input" || undefined} data-small={several || undefined}>
                  {itemsOf(picked as SwapId).map((option) => (
                    <Tile key={option.id} name={option.name} note={option.note} on={option.id === slot.id}
                      onPick={() => { setPart(null); update({ id: option.id, styles: {}, parts: {}, words: several ? option.sample : kind === "input" ? { ...option.sample, state: slot.words.state } : { ...slot.words, label: picked === "action-button" ? option.sample.label : slot.words.label } }); }}>
                      {option.render(several ? option.sample : picked === "input" ? { ...option.sample, bare: true } : picked === "alert" ? { label: slot.words.label, tone: slot.words.tone } : picked === "action-button" ? option.sample : slot.words)}
                    </Tile>
                  ))}
                </div>
              </>
            ) : (
              <>
                {item.tip && !part && <p className="tip">{item.tip}</p>}
                {Object.keys(pieces).length > 0 && (
                  <div className="pieces" role="group" aria-label="Part to change">
                    {[null, ...Object.keys(pieces)].map((name) => <button key={name ?? ""} type="button" aria-pressed={part === name} data-away={away(name) || undefined} data-edited={(name ? slot.parts?.[name] : Object.keys(slot.styles).length) ? "" : undefined} onClick={() => setPart(name)}>{name ?? "Whole"}</button>)}
                  </div>
                )}
                {part && away(part) && <p className="tip">{isMoment(part) ? "You'll see this in the preview when it happens." : "This isn't in the preview right now."} Your changes are still added to the code.</p>}
                <Adjust key={slot.id + part + Boolean(css)} part={part} css={css} label={!item.sample.label ? null : nameOf[picked].group === "forms" ? "Label" : "Text"} canMoveText={/display: inline-flex;/.test(css)} stage={stage} className={className} slot={part ? { ...slot, styles: slot.parts?.[part] ?? {} } : slot}
                  onChange={(change) => {
                    if (!part || !change.styles) return update(change);
                    const { [part]: _, ...others } = slot.parts ?? {};
                    update({ parts: Object.keys(change.styles).length ? { ...others, [part]: change.styles } : others });
                  }} />
              </>
            )}
          </div>
        </aside>
      </div>
      {report?.(edits)}
      {children}
      {kind && (
        <>
          <section className="after" id="add-it">
            <h2>How to install</h2>
            <p>Add this component with the shadcn CLI, or copy the source. </p>
            <Code key={slot.id} tabs={[
              { name: "Install", code: install },
              { name: `${slot.id}.tsx`, code: more.tsx },
              { name: `${slot.id}.jsx`, code: more.jsx },
              { name: `${slot.id}.css`, code: css ? changed(css) : () => loadSource(id).then((s) => changed(s.css)) },
            ]} />
          </section>
          <section className="after" id="use-it">
            <h2>How to use</h2>
            <Code tabs={[{ name: single && !several ? item.name : `${item.name} ${nameOf[picked].one}`, code: `import { ${name(slot.id)} } from "@/components/bluekit/${slot.id}";\n\n${item.usage(slot.words)}` }]} />
          </section>
        </>
      )}
    </>
  );
}
/** The parts that are in the preview now. Some only show after you open a menu or cause an error. */
function usePresent(stage: React.RefObject<HTMLDivElement | null>, id: string) {
  const [found, setFound] = useState<string | null>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const look = () => setFound(Object.entries(partsOf(id)).filter(([, part]) => node.querySelector(elementOf(selectorsOf(part)[0]))).map(([name]) => name).join("|"));
    look();
    const watch = new MutationObserver(look);
    watch.observe(node, { childList: true, subtree: true, attributes: true });
    return () => watch.disconnect();
  }, [stage, id]);
  return found?.split("|");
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

/** Which settings make sense for what's picked. */
const LINES = {
  picture: ["width", "height", "border-radius", "opacity"],
  icon: ["color", "width", "height", "opacity"],
  shape: ["background-color", "width", "height", "border-radius", "opacity"],
  moment: ["background-color", "color", "border-color", "opacity"],
  placeholder: ["color", "font-size", "font-weight", "opacity"],
  behind: ["background-color", "opacity"],
  words: Object.keys(RULES).filter((p) => RULES[p].main),
};
function linesFor(node: Element, name: string | null, selector: string) {
  if (selector.endsWith("::placeholder")) return LINES.placeholder;
  if (selector.endsWith("::backdrop")) return LINES.behind;
  if (name && isMoment(name)) return LINES.moment;
  const pseudo = selector.match(/::[\w-]+$/)?.[0];
  const style = getComputedStyle(node, pseudo && /before|after/.test(pseudo) ? pseudo : undefined);
  const border = parseFloat(style.borderTopWidth) || parseFloat(style.borderRightWidth) ? ["border-color", ...(style.borderWidth.includes(" ") ? [] : ["border-width"])] : [];
  if (node.tagName === "IMG") return LINES.picture;
  if (node.tagName === "svg") return LINES.icon;
  if (pseudo ? !/before|after/.test(pseudo) || style.content === '""' : name && !node.textContent && !node.childElementCount && !/^(INPUT|TEXTAREA|SELECT|PROGRESS)$/.test(node.tagName)) return [...LINES.shape, ...border];
  return [...LINES.words, ...(name ? ["height"] : []), ...(name && /flex|grid/.test(style.display) ? ["gap"] : []), ...border];
}
/** What the CSS file says, for things the browser won't tell us, such as a slider's handle. */
function written(css: string, selector: string, property: string) {
  const at = `\n${css}`.indexOf(`\n${selector} {\n`);
  return at < 0 ? "" : css.slice(at, css.indexOf("\n}", at)).match(new RegExp(`\\n  ${property}: ([^;]*);`))?.[1] ?? "";
}

function Adjust({ part, css, label, canMoveText, stage, className, slot, onChange }: { /** The name of the piece, or null for the whole component. */ part: string | null; css: string; label: string | null; canMoveText: boolean; stage: React.RefObject<HTMLDivElement | null>; className: string; slot: Slot; onChange: (change: Partial<Slot>) => void }) {
  const [now, setNow] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [fits, setFits] = useState<string[]>(LINES.words);
  const lines = [...new Set([...fits, ...Object.keys(slot.styles)])];
  const changed = Object.keys(slot.styles).join();
  useEffect(() => {
    const pieces = partsOf(slot.id);
    const selector = part ? selectorsOf(pieces[part])[0] : `.${className}`;
    const moment = Boolean(part && isMoment(part));
    const all = [...(stage.current?.querySelectorAll(elementOf(selector, moment)) ?? [])];
    // A plain link is a better example of "Link" than the highlighted one.
    const special = part ? Object.entries(pieces).flatMap(([name, value]: [string, Part]) => (name === part || isMoment(name) ? [] : selectorsOf(value))).filter((s) => s !== selector && s.startsWith(selector) && !s.includes("::")) : [];
    const node = all.find((n) => !special.some((s) => n.matches(s))) ?? all[0];
    if (!node) {
      const fit = moment ? LINES.moment : [...LINES.words, "height"];
      setFits(fit);
      return setNow(Object.fromEntries([...fit, ...changed.split(",")].filter(Boolean).map((p) => [p, written(css, selector, p)])));
    }
    const pseudo = selector.match(/::[\w-]+$/)?.[0];
    const hidden = Boolean(pseudo && !/before|after/.test(pseudo));
    const style = getComputedStyle(node, pseudo && !hidden ? pseudo : undefined);
    const fit = linesFor(node, part, selector);
    setFits(fit);
    setNow(Object.fromEntries([...fit, ...changed.split(",")].filter(Boolean).map((p) => {
      const own = moment || hidden ? written(css, selector, p) : "";
      return [p, own && own !== "inherit" && !own.startsWith("var(") ? own : hidden ? "" : toHex(style.getPropertyValue(p))];
    })));
  }, [stage, className, part, css, changed, slot.styles, slot.id]);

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
      {!part && label && <label className="word"><span>{label}</span><input id="tune-text" type="text" value={slot.words.label} onChange={(e) => onChange({ words: { ...slot.words, label: e.target.value } })} /></label>}
      {!part && slot.words.body !== undefined && <label className="word"><span>{className.endsWith("-input") ? "Placeholder" : "Details"}</span><input id="tune-body" type="text" value={slot.words.body} onChange={(e) => onChange({ words: { ...slot.words, body: e.target.value } })} /></label>}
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
        ) : <Line key={p} property={p} tall={Boolean(part)} value={slot.styles[p] ?? now[p] ?? ""} edited={p in slot.styles} onSet={(v) => set(p, v)} />)}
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

function Line({ property, tall, value, edited, onSet }: { property: string; tall: boolean; value: string; edited: boolean; onSet: (value: string | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const { type, min = 0, max: most = 100 } = RULES[property];
  const max = tall && property === "height" ? 600 : most;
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

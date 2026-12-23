"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { n, seeded, unseen, useOwn, type BloomStyle } from "../../bloom-kit";
import "./journal-date-picker.css";

type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** The name of the field, such as Delivery day. */
  label: string;
  /** The chosen day, like 2027-01-16, if you keep it yourself. An empty text means none. */
  value?: string;
  /** The day that's chosen at the start. */
  defaultValue?: string;
  /** Runs when a day is chosen. */
  onChange?: (day: string) => void;
  /** The first day people can choose. */
  min?: string;
  /** The last day people can choose. */
  max?: string;
  /** Says which other days can't be chosen. */
  isUnavailable?: (day: string) => boolean;
  /** Short notes beside days, such as { "2027-01-18": "Mei's birthday" }. */
  notes?: Record<string, string>;
  /** Today. Leave it out to use the visitor's own date. */
  today?: string;
  /** The language, such as en-GB or fr. */
  locale?: string;
  /** The first day of the week. 0 is Sunday. */
  weekStart?: 0 | 1;
  /** The mark on the chosen day. */
  mark?: "circle" | "cross" | "heart" | "highlight";
  /** Sends the day with a form under this name. */
  name?: string;
};
const DAY = 86_400_000, parse = (day: string) => new Date(`${day}T00:00:00Z`), print = (date: Date) => date.toISOString().slice(0, 10), shift = (day: string, by: number) => print(new Date(parse(day).getTime() + by * DAY));
const month = (day: string, by: number) => { const d = parse(day), to = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + by, 1)), last = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0)).getUTCDate(); to.setUTCDate(Math.min(d.getUTCDate(), last)); return print(to); };
const local = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };

/** A pen mark that's a little different on every day. */
function pen(mark: NonNullable<Props["mark"]>, day: string) {
  const rand = seeded(Number(day.slice(-2)) * 3 + Number(day.slice(5, 7))), j = (v: number, by = 1.6) => n(v + rand(-by, by));
  if (mark === "cross") return [`M${j(9)} ${j(9)}Q${j(21)} ${j(22)} ${j(32)} ${j(32)}`, `M${j(32)} ${j(8)}Q${j(20)} ${j(20)} ${j(8)} ${j(33)}`];
  if (mark === "heart") return [`M${j(20, 0.8)} ${j(34, 0.8)}C${j(4)} ${j(25)} ${j(3)} ${j(8)} ${j(12)} ${j(7)}C${j(17)} ${j(6)} ${j(20)} ${j(10)} ${j(20, 0.6)} ${j(14, 0.6)}C${j(21)} ${j(8)} ${j(27)} ${j(5)} ${j(31)} ${j(8)}C${j(39)} ${j(14)} ${j(32)} ${j(26)} ${j(19, 0.8)} ${j(35, 0.8)}`];
  if (mark === "highlight") return [`M${j(3)} ${j(21)}Q${j(20)} ${j(19)} ${j(37)} ${j(21)}`];
  // The pen goes round once and overshoots, the way people circle a date.
  return [`M${j(27)} ${j(5)}C${j(14)} ${j(1)} ${j(2)} ${j(9)} ${j(3)} ${j(21)}C${j(4)} ${j(34)} ${j(17)} ${j(39)} ${j(27)} ${j(36)}C${j(39)} ${j(32)} ${j(40)} ${j(16)} ${j(32)} ${j(8)}C${j(26)} ${j(3)} ${j(18)} ${j(3)} ${j(11)} ${j(7)}`];
}

export function JournalDatePicker({ label, value, defaultValue = "", onChange, min, max, isUnavailable, notes = {}, today, locale = "en-GB", weekStart = 1, mark = "circle", name, className = "", style, reducedMotion }: Props) {
  const id = useId(), still = useStill({ reducedMotion }), [chosen, setChosen] = useOwn(value, defaultValue, onChange), [here, setHere] = useState<string | null>(null), now = today ?? here;
  // Until the browser says what day it is, it shows the chosen month. With nothing chosen, it waits.
  const [own, setView] = useState<string | null>(value || defaultValue || today || min || null), view = own ?? now ?? "2027-01-01", grid = useRef<HTMLTableElement>(null), move = useRef(false);
  useEffect(() => { if (!today) setHere(local()); }, [today]);
  useEffect(() => { if (value) setView(value); }, [value]);
  const words = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(parse(day));
  const off = (day: string) => Boolean((min && day < min) || (max && day > max) || isUnavailable?.(day));
  const weeks = useMemo(() => {
    const first = `${view.slice(0, 7)}-01`, back = (parse(first).getUTCDay() - weekStart + 7) % 7, start = shift(first, -back), rows: string[][] = [];
    for (let r = 0; r < 6; r++) { const row = Array.from({ length: 7 }, (_, i) => shift(start, r * 7 + i)); if (r && row[0].slice(0, 7) !== view.slice(0, 7)) break; rows.push(row); }
    return rows;
  }, [view.slice(0, 7), weekStart]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (day: string, focus = false) => { move.current = focus; setView(min && day < min ? min : max && day > max ? max : day); };
  useEffect(() => { if (!move.current) return; move.current = false; grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(); }, [view]);
  function keys(e: React.KeyboardEvent) {
    const at = (parse(view).getUTCDay() - weekStart + 7) % 7, to = { ArrowLeft: () => shift(view, -1), ArrowRight: () => shift(view, 1), ArrowUp: () => shift(view, -7), ArrowDown: () => shift(view, 7), Home: () => shift(view, -at), End: () => shift(view, 6 - at), PageUp: () => month(view, e.shiftKey ? -12 : -1), PageDown: () => month(view, e.shiftKey ? 12 : 1) }[e.key];
    if (to) { e.preventDefault(); go(to(), true); }
  }
  const pick = (day: string) => { if (off(day)) return; go(day, true); setChosen(day); };
  const written = Object.entries(notes).filter(([day]) => day.startsWith(view.slice(0, 7))).sort(([a], [b]) => a.localeCompare(b));
  return (
    <div className={`bk-journal-date-picker ${className}`.trim()} style={style as BloomStyle} data-still={still || undefined} role="group" aria-labelledby={`${id}l`}>
      {name && <input type="hidden" name={name} value={chosen} />}
      <div className="bk-journal-date-picker-holes" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>
      <p className="bk-journal-date-picker-label"><span id={`${id}l`}>{label}</span><span aria-live="polite">{chosen ? words(chosen, { weekday: "short", day: "numeric", month: "short" }) : "No day yet"}</span></p>
      <div className="bk-journal-date-picker-top">
        <p id={`${id}m`} aria-live="polite">{own || now ? <>{words(view, { month: "long" })} <span>{view.slice(0, 4)}</span></> : "\u00a0"}</p>
        {([[-1, "Previous month", "M12.5 4.5C10 6.4 8 8 6.8 10.1C8.4 12 10.4 13.8 12.8 15.6"], [1, "Next month", "M7.5 4.5C10 6.4 12 8 13.2 10.1C11.6 12 9.6 13.8 7.2 15.6"]] as const).map(([by, title, d]) => { const to = month(view, by), out = Boolean((by < 0 && min && to.slice(0, 7) < min.slice(0, 7)) || (by > 0 && max && to.slice(0, 7) > max.slice(0, 7))); return <button key={by} type="button" aria-label={title} aria-disabled={out || undefined} onClick={() => { if (!out) go(to); }}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg></button>; })}
      </div>
      <table ref={grid} role="grid" aria-labelledby={`${id}m`} onKeyDown={keys}>
        <thead><tr>{weeks[0].map((day) => <th key={day} scope="col" abbr={words(day, { weekday: "long" })}>{words(day, { weekday: "short" }).slice(0, 2)}</th>)}</tr></thead>
        <tbody>
          {weeks.map((row) => <tr key={row[0]}>{row.map((day) => {
            const inside = day.slice(0, 7) === view.slice(0, 7), on = day === chosen, no = off(day);
            if (!inside) return <td key={day} />;
            return <td key={day} role="gridcell" aria-selected={on}>
              <button type="button" tabIndex={day === view ? 0 : -1} aria-disabled={no || undefined} aria-current={day === now ? "date" : undefined} aria-label={`${words(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${notes[day] ? `, ${notes[day]}` : ""}${no ? ", not available" : ""}`} data-note={notes[day] ? "" : undefined} onClick={() => pick(day)}>
                {on && <svg viewBox="0 0 41 41" aria-hidden="true" data-mark={mark}>{pen(mark, day).map((d, i) => <path key={i} d={d} pathLength={1} style={{ animationDelay: `${i * 160}ms` }} />)}</svg>}
                <span>{Number(day.slice(-2))}</span>
              </button>
            </td>;
          })}</tr>)}
        </tbody>
      </table>
      {written.length > 0 && <ul aria-label="Notes">{written.map(([day, note]) => <li key={day}><b>{Number(day.slice(-2))}</b> {note}</li>)}</ul>}
      <p style={unseen}>Use the arrow keys to move between days, and Page Up or Page Down to change the month.</p>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./calendar.css";

type Props = {
  /** A date such as 2027-01-16. */
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** The first and last dates people can choose. */
  min?: string;
  max?: string;
  /** Such as en-GB. Starts as English. */
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  weekStart?: 0 | 1;
  className?: string;
};

// Dates are kept in UTC, so a time zone can never move them to the day before.
const parse = (text: string) => new Date(`${text}T00:00:00Z`);
const write = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (text: string, days: number) => { const d = parse(text); d.setUTCDate(d.getUTCDate() + days); return write(d); };
function addMonths(text: string, months: number) {
  const d = parse(text), day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return write(d);
}
function localToday() {
  const d = new Date();
  return write(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
}

export function Calendar({ value, defaultValue, onChange, min, max, locale = "en", weekStart = 1, className = "" }: Props) {
  const id = useId();
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const [at, setAt] = useState(chosen ?? min ?? "2000-01-01");
  const [today, setToday] = useState("");
  const grid = useRef<HTMLTableElement>(null);
  const move = useRef(false);

  // Today is only known in the browser, so it's filled in after the first draw.
  useEffect(() => {
    const now = localToday();
    setToday(now);
    if (!chosen && !min) setAt(now);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (move.current) grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    move.current = false;
  }, [at]);

  const say = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(parse(date));
  const off = (date: string) => Boolean((min && date < min) || (max && date > max));
  const first = `${at.slice(0, 7)}-01`;
  const start = addDays(first, -((parse(first).getUTCDay() - weekStart + 7) % 7));
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d))).filter((week) => week.some((d) => d.slice(0, 7) === at.slice(0, 7)));

  function choose(date: string) {
    if (off(date)) return;
    setOwn(date);
    setAt(date);
    onChange?.(date);
  }
  function keys(event: KeyboardEvent) {
    const day = (parse(at).getUTCDay() - weekStart + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7),
      Home: () => addDays(at, -day), End: () => addDays(at, 6 - day), PageUp: () => addMonths(at, -1), PageDown: () => addMonths(at, 1),
    };
    const next = moves[event.key]?.();
    if (!next) return;
    event.preventDefault();
    move.current = true;
    setAt(next);
  }

  return (
    <div className={`bk-calendar ${className}`.trim()}>
      <div className="bk-calendar-top">
        <button type="button" aria-label="Previous month" onClick={() => setAt(addMonths(at, -1))}>‹</button>
        <strong id={id} aria-live="polite">{say(at, { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => setAt(addMonths(at, 1))}>›</button>
      </div>
      <table ref={grid} role="grid" aria-labelledby={id} onKeyDown={keys}>
        <thead><tr>{weeks[0].map((d) => <th key={d} scope="col" abbr={say(d, { weekday: "long" })}>{say(d, { weekday: "short" }).slice(0, 2)}</th>)}</tr></thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((d) => (
                <td key={d} role="gridcell" aria-selected={d === chosen}>
                  {d.slice(0, 7) === at.slice(0, 7) && (
                    <button type="button" tabIndex={d === at ? 0 : -1} aria-disabled={off(d) || undefined} data-chosen={d === chosen || undefined} data-today={d === today || undefined}
                      aria-label={say(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} aria-current={d === today ? "date" : undefined} onClick={() => choose(d)}>
                      {Number(d.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

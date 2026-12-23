"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { FlowerHead, type FlowerKind } from "../../../bloom/bloom-flower";
import { Grown } from "../../../bloom/bloom-plant";
import { cosmos } from "../../../bloom/plant-cosmos";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { Icon, unseen } from "../../block-kit";
import { newId, sayDay, shiftDay, useBloom, useGrowth, useKept, useToday, type BloomProps } from "../../bloom-block";
import "./bloom-habit-tracker.css";

export type TrackedHabit = { id: string; name: string };
/** log has the days each habit was done, by its id. Days are written like 2027-01-16. */
export type HabitRecord = { habits: TrackedHabit[]; log: Record<string, string[]> };
type Props = BloomProps & {
  /** Habits and days, if your own code keeps them. */
  record?: HabitRecord;
  /** What to begin with, if the block keeps them. */
  defaultRecord?: HabitRecord;
  /** Runs after every change, with everything. */
  onChange?: (record: HabitRecord) => void;
  /** Keeps it in this browser, under this name. Leave it out to keep nothing. */
  saveAs?: string;
  /** The heading. */
  title?: string;
  /** The first day of the week. 0 is Sunday, 1 is Monday and 6 is Saturday. */
  weekStart?: 0 | 1 | 6;
  /** Today, like 2027-01-16. Leave it out to use the person's own date. */
  today?: string;
  /** The language for days and months, such as en-GB. */
  locale?: string;
  /** The most habits. A few are easier to keep than many. */
  maxHabits?: number;
};

const KINDS: FlowerKind[] = ["blossom", "daisy", "cosmos", "violet"];
/** The seven days of the week that a day is in. */
export const weekOf = (day: string, weekStart: number) => { const back = (new Date(`${day}T00:00:00Z`).getUTCDay() - weekStart + 7) % 7; return Array.from({ length: 7 }, (_, i) => shiftDay(day, i - back)); };

export function BloomHabitTracker({ record, defaultRecord = { habits: [], log: {} }, onChange, saveAs, title = "This week", weekStart = 1, today: given, locale = "en-GB", maxHabits = 8, ...look }: Props) {
  const id = useId(), { outer, drawn, less, still } = useBloom("bloom-habit-tracker", look), today = useToday(given), host = useRef<HTMLElement>(null);
  const [{ habits, log }, set] = useKept<HabitRecord>({ value: record, first: defaultRecord, onChange, saveAs, check: (s) => Array.isArray((s as HabitRecord)?.habits) && typeof (s as HabitRecord)?.log === "object" });
  const [away, setAway] = useState(0), [name, setName] = useState(""), [gone, setGone] = useState<{ habit: TrackedHabit; at: number; days: string[] }>(), [said, setSaid] = useState("");
  const week = today ? weekOf(shiftDay(today, away * 7), weekStart) : null, days = week ?? Array.from({ length: 7 }, () => ""), marks = habits.reduce((sum, h) => sum + days.filter((d) => d && log[h.id]?.includes(d)).length, 0);
  const part = useGrowth(habits.length ? Math.min(1, 0.3 + (marks / (habits.length * 7)) * 1.1) : 0.2, 1.2, still), full = habits.length >= maxHabits, month = (d: string) => sayDay(d, { month: "long" }, locale);
  const range = week ? (month(week[0]) === month(week[6]) ? `${Number(week[0].slice(8))} to ${Number(week[6].slice(8))} ${month(week[6])}` : `${Number(week[0].slice(8))} ${month(week[0])} to ${Number(week[6].slice(8))} ${month(week[6])}`) : "";
  function toggle(habit: TrackedHabit, day: string) {
    const list = log[habit.id] ?? [], on = !list.includes(day);
    set({ habits, log: { ...log, [habit.id]: on ? [...list, day].sort() : list.filter((d) => d !== day) } }); setSaid(`${habit.name}, ${sayDay(day, { weekday: "long" }, locale)}, ${on ? "done" : "not marked"}.`);
  }
  function add(event: FormEvent) { event.preventDefault(); const words = name.trim(); if (!words || full) return; set({ habits: [...habits, { id: newId(), name: words }], log }); setName(""); setSaid(`${words} added.`); }
  function remove(habit: TrackedHabit) { const { [habit.id]: list = [], ...rest } = log; setGone({ habit, at: habits.indexOf(habit), days: list }); set({ habits: habits.filter((h) => h !== habit), log: rest }); setSaid(`${habit.name} removed.`); }
  // The button that was pressed is gone, so focus goes to the way back.
  const undo = useRef<HTMLButtonElement>(null); useEffect(() => { if (gone) undo.current?.focus(); }, [gone]);
  return (
    <section {...outer} ref={host} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-habit-tracker-in">
        <header>
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="bk-bloom-habit-tracker-range">{range || "\u00A0"}</p>
          <div className="bk-bloom-habit-tracker-weeks"><button type="button" className="bk-bloom-icon" aria-label="The week before" onClick={() => setAway(away - 1)}><Icon d="M12 4.5l-5.5 5.5 5.5 5.5" /></button><button type="button" className="bk-bloom-icon" aria-label="The week after" onClick={() => setAway(away + 1)}><Icon d="M8 4.5l5.5 5.5-5.5 5.5" /></button>{away !== 0 && <button type="button" className="bk-bloom-plain" onClick={() => setAway(0)}>Back to today</button>}</div>
          <p className="bk-bloom-habit-tracker-sum">{marks ? `${marks} small thing${marks === 1 ? "" : "s"} done${away === 0 ? " so far" : ""}.` : away === 0 ? "A new week. Any day is a good one to begin." : "Nothing is marked here."}</p>
          {drawn && !less && <svg viewBox="0 0 220 250" aria-hidden="true"><g transform="translate(112 250)"><Grown drawing={cosmos} growth={part} height={240 * Math.min(1, look.artSize ?? 1)} seed={3} line={1} /></g></svg>}
        </header>
        <div>
          <div className="bk-bloom-habit-tracker-days" aria-hidden="true">{days.map((d, i) => <span key={d || i} data-today={(d && d === today) || undefined}>{d && <>{sayDay(d, { weekday: "short" }, locale)}<b>{Number(d.slice(8))}</b></>}</span>)}</div>
          {habits.length ? <ul>{habits.map((habit, row) => { const list = log[habit.id] ?? [], count = days.filter((d) => d && list.includes(d)).length; return (
            <li key={habit.id}>
              <p><strong>{habit.name}</strong><span>{count ? `${count} day${count === 1 ? "" : "s"}` : ""}</span><button type="button" className="bk-bloom-icon" aria-label={`Remove ${habit.name}`} onClick={() => remove(habit)}><Icon size={15} d="M5 5l10 10M15 5L5 15" /></button></p>
              <div role="group" aria-label={habit.name}>{days.map((day, i) => { const on = Boolean(day && list.includes(day)), later = Boolean(day && today && day > today); return (
                <button key={day || i} type="button" aria-pressed={on} aria-label={day ? sayDay(day, { weekday: "long", day: "numeric", month: "long" }, locale) : "Day"} aria-disabled={later || !day || undefined} onClick={() => { if (day && !later) toggle(habit, day); }}>
                  {drawn ? <svg viewBox="-106 -106 212 212" aria-hidden="true"><circle r="30" className="bk-bloom-habit-tracker-empty" /><g className="bk-bloom-habit-tracker-mark"><FlowerHead kind={KINDS[row % KINDS.length]} seed={row * 7 + i + 2} open={on ? 1 : 0.3} duration={still ? 0 : 0.5} stagger={0.03} line={5.5} /></g></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" className="bk-bloom-habit-tracker-empty" />{on && <path d="M7.5 12.4l3.2 3.2 6-7" className="bk-bloom-habit-tracker-tick" />}</svg>}
                </button>); })}</div>
            </li>); })}</ul> : <p className="bk-bloom-habit-tracker-none">No habits yet. Start with one that takes two minutes.</p>}
          {gone && <p className="bk-bloom-habit-tracker-gone">{gone.habit.name} is off the list. <button ref={undo} type="button" className="bk-bloom-plain" onClick={() => { set({ habits: [...habits.slice(0, gone.at), gone.habit, ...habits.slice(gone.at)], log: { ...log, [gone.habit.id]: gone.days } }); setSaid(`${gone.habit.name} is back.`); setGone(undefined); host.current?.querySelector<HTMLElement>("form input")?.focus(); }}>Put it back</button></p>}
          <form onSubmit={add}><BasicInput label="A new habit" value={name} maxLength={48} autoComplete="off" disabled={full} hint={full ? `That's ${maxHabits}, which is plenty. Remove one to add another.` : undefined} onChange={(e) => setName(e.target.value)} /><SolidButton type="submit" aria-disabled={full || undefined}>Add</SolidButton></form>
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

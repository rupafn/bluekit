"use client";

import { useEffect, useMemo, useState } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { Plant, type PlantKind } from "../../bloom-plants";
import { n, seeded, unseen, useOwn, type BloomStyle } from "../../bloom-kit";
import "./habit-garden.css";

export type Habit = {
  id: string;
  name: string;
  /** How many days a week to aim for. */
  goal: number;
  plant?: PlantKind;
  /** The colour of the flower. */
  petals?: string;
};
/** The days each habit was done, by its id. Days are written like 2027-01-16. */
export type HabitLog = Record<string, string[]>;
type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** One plant for each. Two to six fit best. */
  habits: Habit[];
  /** The days that are done, if you keep them yourself. */
  log?: HabitLog;
  /** The days that are done at the start, if the garden keeps them. */
  defaultLog?: HabitLog;
  /** Runs when a day is ticked or unticked, with everything that's done. */
  onChange?: (log: HabitLog) => void;
  /** Today, like 2027-01-16. Leave it out to use the visitor's own date. */
  today?: string;
  /** How many days a plant looks back on. Keeping the goal for this long brings it into flower. */
  days?: number;
  /** The first day of the week. 0 is Sunday. */
  weekStart?: 0 | 1;
  /** The language for the days, such as en-GB. */
  locale?: string;
  /** Says what the garden is for. Read out, not shown. */
  label?: string;
  /** Lets people change any day of the week. Turn it off to only show progress. */
  editable?: boolean;
};

const DAY = 86_400_000;
const parse = (day: string) => new Date(`${day}T00:00:00Z`), print = (date: Date) => date.toISOString().slice(0, 10), shift = (day: string, by: number) => print(new Date(parse(day).getTime() + by * DAY));
const local = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; };
const PLANTS: PlantKind[] = ["cosmos", "lily", "rose", "violet", "carnation", "daisy"];
/** How grown a plant is. Missing a day slows it down. It never dies. */
export const growthOf = (done: string[], goal: number, today: string, days: number) => { const from = shift(today, 1 - days); return Math.min(1, new Set(done.filter((d) => d >= from && d <= today)).size / Math.max(1, (goal * days) / 7)); };

export function HabitGarden({ habits, log, defaultLog = {}, onChange, today, days = 28, weekStart = 1, locale = "en-GB", label = "Habit garden", editable = true, className = "", style, reducedMotion }: Props) {
  const [done, setDone] = useOwn(log, defaultLog, onChange), still = useStill({ reducedMotion });
  // The server doesn't know what day it is where the visitor lives, so that waits for the browser.
  const [here, setHere] = useState<string | null>(today ?? null), now = today ?? here, [said, setSaid] = useState("");
  useEffect(() => { if (!today) setHere(local()); }, [today]);
  const week = useMemo(() => { if (!now) return null; const back = (parse(now).getUTCDay() - weekStart + 7) % 7; return Array.from({ length: 7 }, (_, i) => shift(now, i - back)); }, [now, weekStart]);
  const name = (day: string, how: "narrow" | "long") => new Intl.DateTimeFormat(locale, { weekday: how, timeZone: "UTC" }).format(parse(day));
  const wide = Math.max(420, habits.length * 150), ground = useMemo(() => { const rand = seeded(9); return { top: Array.from({ length: Math.ceil(wide / 12) + 1 }, (_, i) => `${i * 12} ${n(212 + Math.sin(i * 0.42) * 1.8 + Math.sin(i * 0.17 + 2) * 2.2)}`), grains: Array.from({ length: Math.round(wide / 7) }, () => [n(rand(4, wide - 4)), n(rand(220, 252)), n(rand(0.8, 2.4))]), blades: Array.from({ length: Math.round(wide / 13) }, () => [n(rand(4, wide - 4)), n(rand(6, 17)), n(rand(-6, 6))]) }; }, [wide]);
  function toggle(habit: Habit, day: string) {
    const list = done[habit.id] ?? [], on = !list.includes(day), next = { ...done, [habit.id]: on ? [...list, day].sort() : list.filter((d) => d !== day) };
    const was = growthOf(list, habit.goal, now!, days), is = growthOf(next[habit.id], habit.goal, now!, days);
    setDone(next); setSaid(`${habit.name}, ${name(day, "long")}, ${on ? "done" : "not done"}.${was < 1 && is === 1 ? " It's in flower." : ""}`);
  }
  return (
    <section className={`bk-habit-garden ${className}`.trim()} style={style as BloomStyle} aria-label={label} data-still={still || undefined}>
      <svg className="bk-habit-garden-plot" viewBox={`0 0 ${wide} 256`} role="img" aria-label={now ? habits.map((h) => `${h.name}: ${Math.round(growthOf(done[h.id] ?? [], h.goal, now, days) * 100)}% grown`).join(". ") : label}>
        {habits.map((habit, i) => {
          const growth = now ? growthOf(done[habit.id] ?? [], habit.goal, now, days) : 0, vars: BloomStyle = habit.petals ? { "--bloom-petal": habit.petals, "--bloom-petal-deep": `color-mix(in srgb, ${habit.petals} 62%, #3A1230)` } : {};
          return <g key={habit.id} style={vars} transform={`translate(${n((wide / habits.length) * (i + 0.5))} 216)`}><g className="bk-habit-garden-plant"><Plant kind={habit.plant ?? PLANTS[i % PLANTS.length]} growth={now ? 0.08 + growth * 0.92 : 0} seed={i * 3 + 2} height={150 + ((i * 37) % 26)} /></g></g>;
        })}
        <path d={`M0 256V${ground.top[0].split(" ")[1]}L${ground.top.join("L")}V256Z`} className="bk-habit-garden-soil" />
        <path d={ground.blades.map(([x, h, lean]) => `M${x} 216q${n(lean * 0.2)} ${n(-h * 0.6)} ${lean} ${-h}`).join("")} className="bk-habit-garden-grass" />
        {ground.grains.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={n(r * 0.7)} fill={i % 3 ? "#000" : "#FFF"} fillOpacity={i % 3 ? 0.14 : 0.16} />)}
      </svg>
      <ul>
        {habits.map((habit) => {
          const list = done[habit.id] ?? [], count = week?.filter((d) => list.includes(d)).length ?? 0;
          return (
            <li key={habit.id}>
              <p><strong>{habit.name}</strong><span>{count} of {habit.goal} this week</span></p>
              <div role="group" aria-label={`${habit.name}, this week`}>
                {(week ?? Array.from({ length: 7 }, () => null)).map((day, i) => {
                  const on = Boolean(day && list.includes(day)), later = Boolean(day && now && day > now);
                  return <button key={day ?? i} type="button" aria-pressed={on} aria-label={day ? `${name(day, "long")}${day === now ? ", today" : ""}` : undefined} aria-disabled={later || !editable || !day || undefined} data-today={day === now && day ? "" : undefined} onClick={() => { if (day && editable && !later) toggle(habit, day); }}>
                    <span aria-hidden="true">{day ? name(day, "narrow") : ""}</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength={1} d="M4.6 13.1C6.9 14.6 8.4 16.8 9.6 19.4C12.2 12.6 15.4 8.2 20.6 4.2" /></svg>
                  </button>;
                })}
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Grown } from "../../../bloom/bloom-plant";
import { daisy } from "../../../bloom/plant-daisy";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { Icon, unseen } from "../../block-kit";
import { newId, sayDay, useBloom, useGrowth, useKept, useToday, type BloomProps } from "../../bloom-block";
import "./bloom-daily-checklist.css";

export type ChecklistTask = { id: string; text: string; done: boolean };
type Props = BloomProps & {
  /** The tasks, if your own code keeps them. */
  tasks?: ChecklistTask[];
  /** The tasks to begin with, if the block keeps them. */
  defaultTasks?: ChecklistTask[];
  /** Runs after every change, with all the tasks. */
  onChange?: (tasks: ChecklistTask[]) => void;
  /** Keeps the tasks in this browser, under this name. Add the date to it to have a page for each day. */
  saveAs?: string;
  /** The day of this page, like 2027-01-16. Leave it out to use today. */
  date?: string;
  /** Puts finished tasks in a part that folds away. */
  foldDone?: boolean;
  /** Said when everything is done. */
  doneText?: string;
  /** The most characters in a task. */
  maxLength?: number;
  /** The language for the date, such as en-GB. */
  locale?: string;
};
type Show = "all" | "todo" | "done";
const PENCIL = "M4 16l.7-3.2L13.4 4.1a1.4 1.4 0 0 1 2 0l.5.5a1.4 1.4 0 0 1 0 2L7.2 15.3 4 16z", BIN = "M4.5 6h11M8 6V4.3h4V6M6 6l.7 10h6.6L14 6M8.6 8.8v4.6M11.4 8.8v4.6";

export function BloomDailyChecklist({ tasks: held, defaultTasks = [], onChange, saveAs, date, foldDone = true, doneText = "That's everything. The rest of the day is yours.", maxLength = 120, locale = "en-GB", ...look }: Props) {
  const id = useId(), { outer, drawn, less, still } = useBloom("bloom-daily-checklist", look), day = useToday(date), form = useRef<HTMLFormElement>(null), page = useRef<HTMLDivElement>(null);
  const [tasks, setTasks] = useKept<ChecklistTask[]>({ value: held, first: defaultTasks, onChange, saveAs, check: (s) => Array.isArray(s) && s.every((t) => typeof t?.id === "string" && typeof t?.text === "string") });
  const [text, setText] = useState(""), [show, setShow] = useState<Show>("all"), [editing, setEditing] = useState<{ id: string; text: string }>(), [gone, setGone] = useState<{ task: ChecklistTask; at: number }>(), [said, setSaid] = useState("");
  const todo = tasks.filter((t) => !t.done), done = tasks.filter((t) => t.done), growth = useGrowth(tasks.length ? 0.28 + 0.72 * (done.length / tasks.length) : 0.28, 1.1, still), toAdd = () => form.current?.querySelector("input")?.focus();
  function add(event: FormEvent) { event.preventDefault(); const words = text.trim(); if (!words) return toAdd(); setTasks((all) => [...all, { id: newId(), text: words, done: false }]); setText(""); setSaid(`${words} added.`); if (show === "done") setShow("all"); toAdd(); }
  function tick(task: ChecklistTask, on: boolean) { setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, done: on } : t))); setSaid(`${task.text}, ${on ? "done" : "not done"}.`);
    // It may have moved to another list, or been folded away. Then focus goes to the task that's in its place.
    const list = on ? todo : done, next = list[list.indexOf(task) + 1] ?? list[list.indexOf(task) - 1];
    requestAnimationFrame(() => { if (document.activeElement === document.body) (page.current?.querySelector<HTMLElement>(next ? `[data-id="${CSS.escape(next.id)}"] input` : "summary") ?? page.current?.querySelector<HTMLElement>("form input"))?.focus(); });
  }
  function remove(task: ChecklistTask) { setGone({ task, at: tasks.indexOf(task) }); setTasks((all) => all.filter((t) => t.id !== task.id)); setSaid(`${task.text} removed.`); requestAnimationFrame(toAdd); }
  function leave() { const at = editing?.id; setEditing(undefined); requestAnimationFrame(() => page.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(at ?? "")}"] [data-change]`)?.focus()); }
  function keep(event: FormEvent) { event.preventDefault(); const words = editing!.text.trim(); if (words) setTasks((all) => all.map((t) => (t.id === editing!.id ? { ...t, text: words } : t))); leave(); }
  const open = editing?.id; useEffect(() => { const field = open && page.current?.querySelector<HTMLInputElement>("li form input"); if (field) { field.focus(); field.select(); } }, [open]);
  const line = (task: ChecklistTask) => (
    <li key={task.id} data-id={task.id}>
      {editing?.id === task.id ? <form onSubmit={keep} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); leave(); } }}><BasicInput label={`Change “${task.text}”`} hideLabel value={editing.text} maxLength={maxLength} onChange={(e) => setEditing({ id: task.id, text: e.target.value })} /><SolidButton type="submit">Keep</SolidButton></form> : <>
        <label><input type="checkbox" checked={task.done} onChange={(e) => tick(task, e.target.checked)} /><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M5.4 6.2C11 5.2 19 5.3 24.6 5.9 25.3 12 25.2 19 24.5 24.6 18.6 25.3 11.4 25.3 5.6 24.5 4.8 18.6 4.7 12 5.4 6.2Z" /><path pathLength={1} d="M8 15.6C10.6 17.4 12 19.8 13 22.6 15.8 14.4 20.4 8 27.6 2.8" /></svg><span>{task.text}</span></label>
        <button type="button" data-change="" className="bk-bloom-icon" aria-label={`Change ${task.text}`} onClick={() => setEditing({ id: task.id, text: task.text })}><Icon size={17} d={PENCIL} /></button><button type="button" className="bk-bloom-icon" aria-label={`Remove ${task.text}`} onClick={() => remove(task)}><Icon size={17} d={BIN} /></button>
      </>}
    </li>
  );
  const say = (how: Intl.DateTimeFormatOptions) => (day ? sayDay(day, how, locale) : "\u00A0"), all = tasks.length > 0 && !todo.length;
  return (
    <section {...outer} aria-labelledby={`${id}-day`}>
      <div className="bk-bloom-daily-checklist-in">
        <header>
          <h2 id={`${id}-day`}><span style={unseen}>Tasks for </span><span>{say({ weekday: "long" })}</span> <b>{day ? Number(day.slice(8)) : "\u00A0"}</b> <span>{say({ month: "long", year: "numeric" })}</span></h2>
          <p className="bk-bloom-daily-checklist-sum">{!tasks.length ? "An open day." : all ? doneText : `${done.length} of ${tasks.length} done`}</p>
          {drawn && <svg viewBox="-100 -330 220 330" aria-hidden="true"><Grown drawing={daisy} growth={less ? 1 : growth} height={less ? 200 : 320} seed={2} line={1.2} /></svg>}
        </header>
        <div ref={page} className="bk-bloom-daily-checklist-page">
          <form ref={form} onSubmit={add}><BasicInput label="Add something for today" value={text} maxLength={maxLength} autoComplete="off" onChange={(e) => setText(e.target.value)} /><SolidButton type="submit">Add</SolidButton></form>
          {tasks.length > 0 && <div className="bk-bloom-daily-checklist-show" role="group" aria-label="Show">{([["all", "All", tasks.length], ["todo", "To do", todo.length], ["done", "Done", done.length]] as const).map(([key, name, count]) => <button key={key} type="button" aria-pressed={show === key} onClick={() => setShow(key)}>{name} <span>{count}</span></button>)}</div>}
          {show !== "done" && todo.length > 0 && <ul aria-label="To do">{todo.map(line)}</ul>}
          {show === "todo" && !todo.length && tasks.length > 0 && <p className="bk-bloom-daily-checklist-none">Nothing left to do.</p>}
          {show !== "todo" && (done.length > 0 ? (show === "all" && foldDone ? <details open={all || undefined}><summary>{done.length} done</summary><ul aria-label="Done">{done.map(line)}</ul></details> : <ul aria-label="Done">{done.map(line)}</ul>) : show === "done" && <p className="bk-bloom-daily-checklist-none">Nothing yet, and that&apos;s fine.</p>)}
          {!tasks.length && <p className="bk-bloom-daily-checklist-none">Write down one thing you&apos;d be glad to have done tonight.</p>}
          {gone && <p className="bk-bloom-daily-checklist-none">Removed. <button type="button" className="bk-bloom-plain" onClick={() => { setTasks((list) => [...list.slice(0, gone.at), gone.task, ...list.slice(gone.at)]); setSaid(`${gone.task.text} is back.`); setGone(undefined); toAdd(); }}>Put “{gone.task.text}” back</button></p>}
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

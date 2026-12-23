"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { SegmentedControl } from "../../../components/actions/segmented-control/segmented-control";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { EmptyState } from "../../../components/display/empty-state/empty-state";
import { Checkbox } from "../../../components/forms/checkbox/checkbox";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, Icon, type BlockProps } from "../../block-kit";
import "./daily-task-list.css";

export type Task = { id: string; text: string; done?: boolean };
type Props = BlockProps & {
  /** The tasks to begin with. */
  tasks: Task[];
  /** Runs after every change, with the whole list, so you can save it. */
  onChange?: (tasks: Task[]) => void;
  /** The heading. */
  title?: string;
  /** Offers to show one task at a time, for days when a list is too much. */
  oneAtATime?: boolean;
  /** Said when everything is done. */
  doneText?: string;
  /** The most characters in a task. */
  maxLength?: number;
};
type Filter = "open" | "done" | "all";
const PENCIL = "M12.9 4.3l2.8 2.8M4 16l.7-3.3 8.5-8.5a1.7 1.7 0 0 1 2.5 2.5L7.2 15.3 4 16z", BIN = "M4 6h12M8 6V4.2h4V6M5.5 6l.7 10h7.6l.7-10";

export function DailyTaskList({ tasks: first, onChange, title = "Today", oneAtATime = true, doneText = "That's everything. The rest of the day is yours.", maxLength = 140, ...look }: Props) {
  const id = useId(), add = useRef<HTMLFormElement>(null), edit = useRef<HTMLFormElement>(null), [tasks, setTasks] = useState(first), [filter, setFilter] = useState<Filter>("open"), [text, setText] = useState(""), [editing, setEditing] = useState<string>(), [draft, setDraft] = useState(""), [gone, setGone] = useState<{ task: Task; at: number }>(), [one, setOne] = useState(false), [skip, setSkip] = useState(0), next = useRef(0);
  const open = tasks.filter((t) => !t.done), done = tasks.length - open.length, shown = one ? (open.length ? [open[skip % open.length]] : []) : tasks.filter((t) => filter === "all" || Boolean(t.done) === (filter === "done"));
  const change = (list: Task[]) => { setTasks(list); onChange?.(list); };
  useEffect(() => { const field = edit.current?.querySelector("input"); if (editing) { field?.focus(); field?.select(); } }, [editing]);
  const toAdd = () => add.current?.querySelector("input")?.focus();
  const back = (task: string) => requestAnimationFrame(() => document.getElementById(`${id}-${task}-edit`)?.focus());
  function create(event: FormEvent) { event.preventDefault(); if (!text.trim()) return toAdd(); change([...tasks, { id: `new-${Date.now()}-${next.current++}`, text: text.trim() }]); setText(""); if (filter === "done") setFilter("open"); }
  function keep(task: Task) { const words = draft.trim(); if (words && words !== task.text) change(tasks.map((t) => (t === task ? { ...t, text: words } : t))); setEditing(undefined); back(task.id); }
  function remove(task: Task) { setGone({ task, at: tasks.indexOf(task) }); change(tasks.filter((t) => t !== task)); toAdd(); }
  const said = !tasks.length ? "" : !open.length ? doneText : done === 0 ? `${open.length} for today. Start anywhere.` : `${done} done, ${open.length} left. Any one of them counts.`;
  return (
    <section {...block("daily-task-list", look)} aria-labelledby={`${id}-title`}>
      <div className="bk-daily-task-list-in">
        <header><h2 id={`${id}-title`}>{title}</h2><p aria-live="polite">{said}</p>{tasks.length > 0 && <progress max={tasks.length} value={done} aria-label={`${done} of ${tasks.length} done`} />}</header>
        {!one && <form ref={add} onSubmit={create}><BasicInput label="Add a task" name="task" autoComplete="off" maxLength={maxLength} value={text} onChange={(e) => setText(e.target.value)} /><SolidButton type="submit">Add</SolidButton></form>}
        {tasks.length > 0 && <div className="bk-daily-task-list-show">
          {!one && <SegmentedControl label="Which tasks to show" name={`${id}-show`} value={filter} onChange={(v) => setFilter(v as Filter)} options={[{ value: "open", label: "To do" }, { value: "done", label: "Done" }, { value: "all", label: "All" }]} />}
          {oneAtATime && open.length > 1 && <button type="button" onClick={() => { setOne(!one); setSkip(0); }}>{one ? "Show the whole list" : "Show me just one"}</button>}
          {one && open.length > 1 && <button type="button" onClick={() => setSkip(skip + 1)}>A different one</button>}
        </div>}
        <ul data-one={one || undefined}>{shown.map((task) => (
          <li key={task.id} data-done={task.done || undefined}>
            {editing === task.id ? <form ref={edit} onSubmit={(e) => { e.preventDefault(); keep(task); }}><BasicInput label={`Change “${task.text}”`} hideLabel maxLength={maxLength} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setEditing(undefined); back(task.id); } }} /><SolidButton type="submit">Keep</SolidButton></form> : <>
              <Checkbox label={task.text} checked={Boolean(task.done)} onChange={(e) => change(tasks.map((t) => (t === task ? { ...t, done: e.target.checked } : t)))} />
              <button type="button" id={`${id}-${task.id}-edit`} aria-label={`Change “${task.text}”`} onClick={() => { setDraft(task.text); setEditing(task.id); }}><Icon d={PENCIL} /></button>
              <button type="button" aria-label={`Delete “${task.text}”`} onClick={() => remove(task)}><Icon d={BIN} /></button>
            </>}
          </li>
        ))}</ul>
        {!tasks.length ? <EmptyState title="Nothing planned">One small thing is enough to begin with.</EmptyState> : !shown.length && <p className="bk-daily-task-list-none">{filter === "done" && !one ? "Nothing here yet, and that's fine." : "Nothing left to do."}</p>}
        <p className="bk-daily-task-list-gone" role="status">{gone && <>Deleted “{gone.task.text}”. <button type="button" onClick={() => { change([...tasks.slice(0, gone.at), gone.task, ...tasks.slice(gone.at)]); setGone(undefined); toAdd(); }}>Undo</button></>}</p>
      </div>
    </section>
  );
}

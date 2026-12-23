"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { FlowerKind } from "../../../bloom/bloom-flower";
import { Grown, type Drawing } from "../../../bloom/bloom-plant";
import { Seed, Stalk } from "../../../bloom/bloom-stalk";
import { daffodil } from "../../../bloom/plant-daffodil";
import { lily } from "../../../bloom/plant-lily";
import { rose } from "../../../bloom/plant-rose";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Checkbox } from "../../../components/forms/checkbox/checkbox";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { Icon, unseen } from "../../block-kit";
import { newId, useBloom, useGrowth, useKept, type BloomProps } from "../../bloom-block";
import "./bloom-task-garden.css";

export type GardenState = "seed" | "growing" | "resting" | "bloom";
/** progress goes from 0 to 100. A task keeps its flower, so the garden looks the same tomorrow. */
export type GardenTask = { id: string; text: string; state: GardenState; progress: number; flower?: FlowerKind };
type Props = BloomProps & {
  /** The tasks, if your own code keeps them. */
  tasks?: GardenTask[];
  /** The tasks to begin with, if the block keeps them. */
  defaultTasks?: GardenTask[];
  /** Runs after every change, with all the tasks. */
  onChange?: (tasks: GardenTask[]) => void;
  /** Keeps the garden in this browser, under this name. Leave it out to keep nothing. */
  saveAs?: string;
  /** The heading. */
  title?: string;
  /** How many small steps it takes to finish a task that's been started. */
  steps?: number;
  /** The flowers people plant. New tasks take turns. */
  flowers?: ("blossom" | "cosmos" | "daisy" | "violet")[];
  /** Colours for the petals. They take turns. Leave it out to use the palette's. */
  petals?: string[];
  /** The most characters in a task. */
  maxLength?: number;
};

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"], many = (n: number) => COUNT[n] ?? String(n);
const PENCIL = "M4 16l.7-3.2L13.4 4.1a1.4 1.4 0 0 1 2 0l.5.5a1.4 1.4 0 0 1 0 2L7.2 15.3 4 16z", BIN = "M4.5 6h11M8 6V4.3h4V6M6 6l.7 10h6.6L14 6M8.6 8.8v4.6M11.4 8.8v4.6";
/** How grown a plant is for a task. A seed is still in the ground, and only a finished task is in flower. */
export const growthOf = ({ state, progress }: Pick<GardenTask, "state" | "progress">) => (state === "seed" ? 0 : state === "bloom" ? 1 : 0.2 + 0.54 * Math.min(1, Math.max(0, progress / 100)));
/** What the garden says. It counts what happened, and never what didn't. */
export function gardenWords(tasks: GardenTask[]) {
  const done = tasks.filter((t) => t.state === "bloom").length, growing = tasks.filter((t) => t.state === "growing" || t.state === "resting").length;
  const line = !tasks.length ? "Plant something small." : done === tasks.length ? "Everything is in flower." : done ? `${many(done)} flower${done > 1 ? "s" : ""} bloomed today.` : tasks.some((t) => t.progress > 0) ? "You made a little progress today." : growing ? "Your garden is growing." : "One small thing at a time.";
  return { line, done, growing };
}
const BEHIND: [drawing: Drawing, x: number, height: number, from: number][] = [[rose, 23, 236, 2], [lily, 83, 262, 3], [daffodil, 52, 244, 5]];
const TUFTS = [3, 9, 17, 24, 31, 38, 46, 57, 63, 71, 78, 84, 93, 97];

function Bed({ task, x, size, petals, still, stirred }: { task: GardenTask; x: number; size: number; petals?: string; still: boolean; stirred: boolean }) {
  const growth = useGrowth(growthOf(task), task.state === "bloom" ? 1.9 : 1.1, still), seed = [...task.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 97;
  return (
    <svg x={`${x}%`} y="100%" overflow="visible">
      {growth < 0.2 && <g transform="translate(0 -26)" opacity={1 - growth * 5}><Seed size={11} /></g>}
      <g transform="translate(0 -47)"><g className="bk-bloom-task-garden-plant" data-stirred={stirred || undefined} data-open={task.state === "bloom" || undefined}><Stalk kind={task.flower ?? "blossom"} growth={growth} seed={seed + 1} height={size} petals={petals} /></g></g>
    </svg>
  );
}
function Behind({ drawing, x, height, full, still, seed }: { drawing: Drawing; x: number; height: number; full: number; still: boolean; seed: number }) {
  const growth = useGrowth(full, 2.6, still);
  return <svg x={`${x}%`} y="100%" overflow="visible"><g transform="translate(0 -52)"><Grown drawing={drawing} growth={growth} height={height} seed={seed} line={0.7} /></g></svg>;
}

export function BloomTaskGarden({ tasks: held, defaultTasks = [], onChange, saveAs, title = "Grow your garden", steps = 4, flowers = ["blossom", "daisy", "cosmos", "violet"], petals, maxLength = 120, ...look }: Props) {
  const id = useId(), { outer, drawn, more, less, still } = useBloom("bloom-task-garden", look), form = useRef<HTMLFormElement>(null), list = useRef<HTMLUListElement>(null);
  const [tasks, setTasks] = useKept<GardenTask[]>({ value: held, first: defaultTasks, onChange, saveAs, check: (s) => Array.isArray(s) && s.every((t) => typeof t?.id === "string" && typeof t?.text === "string") });
  const [text, setText] = useState(""), [editing, setEditing] = useState<{ id: string; text: string }>(), [gone, setGone] = useState<{ task: GardenTask; at: number }>(), [asking, setAsking] = useState(false), [near, setNear] = useState(""), [said, setSaid] = useState("");
  const { line, done, growing } = gardenWords(tasks), step = 100 / Math.max(1, Math.round(steps)), art = look.artSize ?? 1, size = Math.max(96, 176 - Math.max(0, tasks.length - 6) * 9) * art;
  const toAdd = () => form.current?.querySelector("input")?.focus();
  const change = (task: GardenTask, next: Partial<GardenTask>, words: string) => { setTasks((all) => all.map((t) => (t.id === task.id ? { ...t, ...next } : t))); setSaid(`${task.text}. ${words}`); };
  function plant(event: FormEvent) {
    event.preventDefault();
    const words = text.trim(); if (!words) return toAdd();
    setTasks((all) => [...all, { id: newId(), text: words.slice(0, maxLength), state: "seed", progress: 0, flower: flowers[all.length % flowers.length] }]); setText(""); setSaid(`${words}. Seed planted.`); toAdd();
  }
  function grow(task: GardenTask) { const progress = Math.min(100, Math.round(task.progress + step)); if (progress >= 100) finish(task); else change(task, { state: "growing", progress }, `${progress}% grown.`); }
  function finish(task: GardenTask) { change(task, { state: "bloom", progress: 100 }, "Done. A flower is opening."); }
  function remove(task: GardenTask) { setGone({ task, at: tasks.indexOf(task) }); setTasks((all) => all.filter((t) => t.id !== task.id)); setSaid(`${task.text} is out of the garden.`); requestAnimationFrame(toAdd); }
  function keep(event: FormEvent) { event.preventDefault(); const words = editing!.text.trim(); if (words) setTasks((all) => all.map((t) => (t.id === editing!.id ? { ...t, text: words } : t))); leave(); }
  function leave() { const at = editing?.id; setEditing(undefined); requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(at ?? "")}"] [data-change]`)?.focus()); }
  const open = editing?.id;
  useEffect(() => { const field = open && list.current?.querySelector<HTMLInputElement>("form input"); if (field) { field.focus(); field.select(); } }, [open]);
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      {drawn && <svg className="bk-bloom-task-garden-scene" aria-hidden="true">
        <svg className="bk-bloom-task-garden-ground" x="0" y="100%" width="100%" height="1" overflow="visible" viewBox="0 0 1000 1" preserveAspectRatio="none"><path d="M0-48C120-52 210-44 330-47S560-53 690-47 900-45 1000-50V0H0Z" className="bk-bloom-task-garden-soil" /><path d="M0-48C120-52 210-44 330-47S560-53 690-47 900-45 1000-50" className="bk-bloom-task-garden-line" /></svg>
        {!less && BEHIND.map(([drawing, x, height, from], i) => <Behind key={x} drawing={drawing} x={x} height={height * art} full={Math.min(1, Math.max(0, (done - from + (more ? 3 : 2)) / 3))} still={still} seed={i + 2} />)}
        {TUFTS.filter((_, i) => !less || i % 3 === 0).map((x, i) => <svg key={x} x={`${x}%`} y="100%" overflow="visible"><path transform="translate(0 -46)" d={`M0 0q-1-7-${4 + (i % 3)}-${11 + (i % 4) * 2}M2 0q0-8 1-${14 + (i % 3) * 3}M4 0q2-6 ${5 + (i % 2)}-${9 + (i % 5)}`} className="bk-bloom-task-garden-grass" /></svg>)}
        {tasks.map((task, i) => <Bed key={task.id} task={task} x={((i + 0.5) / tasks.length) * 84 + 8} size={size * (i % 2 ? 0.88 : 1.04)} petals={petals?.length ? petals[i % petals.length] : undefined} still={still} stirred={near === task.id} />)}
      </svg>}
      <div className="bk-bloom-task-garden-in">
        <div className="bk-bloom-task-garden-side">
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="bk-bloom-task-garden-words">{line}</p>
          {tasks.length > 0 && <p className="bk-bloom-task-garden-count">{done} of {tasks.length} done{growing > 0 && `, ${growing} growing`}</p>}
          <form ref={form} onSubmit={plant}><BasicInput label="What would you like to grow?" value={text} maxLength={maxLength} autoComplete="off" onChange={(e) => setText(e.target.value)} /><SolidButton type="submit">Plant it</SolidButton></form>
          {gone && <p className="bk-bloom-task-garden-gone">Removed. <button type="button" className="bk-bloom-plain" onClick={() => { setTasks((all) => [...all.slice(0, gone.at), gone.task, ...all.slice(gone.at)]); setGone(undefined); setSaid(`${gone.task.text} is back.`); toAdd(); }}>Put “{gone.task.text}” back</button></p>}
        </div>
        <div>
          {tasks.length ? <ul ref={list} aria-label="Tasks">{tasks.map((task) => (
            <li key={task.id} data-id={task.id} data-state={task.state} onPointerEnter={() => setNear(task.id)} onPointerLeave={() => setNear("")} onFocus={() => setNear(task.id)} onBlur={() => setNear("")}>
              {editing?.id === task.id ? <form onSubmit={keep} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); leave(); } }}><BasicInput label={`Change “${task.text}”`} hideLabel value={editing.text} maxLength={maxLength} onChange={(e) => setEditing({ id: task.id, text: e.target.value })} /><SolidButton type="submit">Keep</SolidButton></form> : <>
                <Checkbox label={task.text} checked={task.state === "bloom"} onChange={(e) => (e.target.checked ? finish(task) : change(task, { state: "growing", progress: Math.round(100 - step) }, "Not done yet. It's back to a bud."))} />
                <div className="bk-bloom-task-garden-do">
                  <span className="bk-bloom-task-garden-state">{{ seed: "Planted", growing: task.progress ? `${task.progress}% grown` : "Sprouting", resting: "Resting", bloom: "In flower" }[task.state]}</span>
                  {task.state === "seed" && <button type="button" className="bk-bloom-plain" onClick={() => change(task, { state: "growing" }, "Started. It's sprouting.")}>Start<span style={unseen}> {task.text}</span></button>}
                  {task.state === "growing" && <><button type="button" className="bk-bloom-plain" onClick={() => grow(task)}>A little more<span style={unseen}>: {task.text}</span></button><button type="button" className="bk-bloom-plain" onClick={() => change(task, { state: "resting" }, "Resting. It keeps what it has.")}>Pause<span style={unseen}> {task.text}</span></button></>}
                  {task.state === "resting" && <button type="button" className="bk-bloom-plain" onClick={() => change(task, { state: "growing" }, "Growing again.")}>Carry on<span style={unseen}> with {task.text}</span></button>}
                </div>
                <button type="button" data-change="" className="bk-bloom-icon" aria-label={`Change ${task.text}`} onClick={() => setEditing({ id: task.id, text: task.text })}><Icon d={PENCIL} /></button>
                <button type="button" className="bk-bloom-icon" aria-label={`Remove ${task.text}`} onClick={() => remove(task)}><Icon d={BIN} /></button>
              </>}
            </li>
          ))}</ul> : <p className="bk-bloom-task-garden-none">Nothing is planted yet. Each task starts as a seed, grows as you work on it, and flowers when it&apos;s done. Nothing here wilts.</p>}
          {tasks.length > 0 && <div className="bk-bloom-task-garden-clear">{asking
            ? <p role="alertdialog" aria-label="Clear the garden">Clear the garden? All {tasks.length} tasks go, and this can&apos;t be undone. <button type="button" autoFocus className="bk-bloom-plain" onClick={() => { setAsking(false); }}>Keep it</button> <button type="button" className="bk-bloom-plain" onClick={() => { setTasks([]); setGone(undefined); setAsking(false); setSaid("The garden is clear."); toAdd(); }}>Clear it</button></p>
            : <button type="button" className="bk-bloom-plain" onClick={() => setAsking(true)}>Start a new garden</button>}</div>}
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

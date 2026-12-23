"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Grown } from "../../../bloom/bloom-plant";
import { carnation } from "../../../bloom/plant-carnation";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { unseen } from "../../block-kit";
import { newId, sayDay, useBloom, useKept, useToday, type BloomProps } from "../../bloom-block";
import "./bloom-gratitude-journal.css";

export type JournalEntry = { id: string; day: string; text: string; prompt?: string; mood?: string };
type Props = BloomProps & {
  /** The entries, if your own code keeps them. The newest comes first. */
  entries?: JournalEntry[];
  /** The entries to begin with, if the block keeps them. */
  defaultEntries?: JournalEntry[];
  /** Runs after every change, with all the entries. Nothing is sent anywhere unless your own code does it. */
  onChange?: (entries: JournalEntry[]) => void;
  /** Keeps the entries in this browser, under this name. They stay on the device, and anyone who uses that browser can read them. */
  saveAs?: string;
  /** The heading. */
  title?: string;
  /** What it asks. With several, there's a new one each day. */
  prompts?: string[];
  /** Words for how the day was. Leave it empty to skip the question. */
  moods?: string[];
  /** Today, like 2027-01-16. Leave it out to use the person's own date. */
  today?: string;
  /** The most characters in an entry. */
  maxLength?: number;
  /** How many earlier entries to show at first. */
  shown?: number;
  /** The language for dates, such as en-GB. */
  locale?: string;
};
/** The same question all day, for everyone who has the same list. */
export const promptOf = (prompts: string[], day: string) => (prompts.length ? prompts[(day ? Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) : 0) % prompts.length] : "");

export function BloomGratitudeJournal({ entries: held, defaultEntries = [], onChange, saveAs, title = "Something good", prompts = ["What was good today, however small?", "Who made today easier?", "What did you notice on the way?", "What would you like to remember from today?"], moods = ["Heavy", "Quiet", "Steady", "Light"], today: given, maxLength = 1000, shown = 3, locale = "en-GB", ...look }: Props) {
  const id = useId(), { outer, drawn, more } = useBloom("bloom-gratitude-journal", look), today = useToday(given), area = useRef<HTMLTextAreaElement>(null), list = useRef<HTMLDivElement>(null);
  const [entries, set] = useKept<JournalEntry[]>({ value: held, first: defaultEntries, onChange, saveAs, check: (s) => Array.isArray(s) && s.every((e) => typeof e?.id === "string" && typeof e?.text === "string") });
  const [text, setText] = useState(""), [mood, setMood] = useState(""), [editing, setEditing] = useState(""), [asking, setAsking] = useState(""), [wrong, setWrong] = useState(""), [all, setAll] = useState(false), [said, setSaid] = useState("");
  const old = entries.find((e) => e.id === editing), prompt = old?.prompt ?? promptOf(prompts, today), day = old?.day ?? today, left = maxLength - text.length;
  const clear = () => { setText(""); setMood(""); setEditing(""); setWrong(""); };
  function save(event: FormEvent) {
    event.preventDefault(); const words = text.trim();
    if (!words) { setWrong("Write a word or two first."); return area.current?.focus(); }
    if (left < 0) { setWrong(`That's ${-left} characters too long.`); return area.current?.focus(); }
    if (old) set((list) => list.map((e) => (e.id === old.id ? { ...e, text: words, mood: mood || undefined } : e))); else set((list) => [{ id: newId(), day: today, text: words, prompt, ...(mood ? { mood } : {}) }, ...list]);
    setSaid(old ? "Changed." : "Kept."); clear();
  }
  function edit(entry: JournalEntry) { setEditing(entry.id); setText(entry.text); setMood(entry.mood ?? ""); setWrong(""); setAsking(""); area.current?.focus(); area.current?.scrollIntoView({ block: "nearest" }); }
  const ask = useRef<HTMLButtonElement>(null); useEffect(() => { if (asking) ask.current?.focus(); }, [asking]);
  const visible = all ? entries : entries.slice(0, shown);
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-gratitude-journal-in">
        <form onSubmit={save} noValidate>
          {drawn && <svg className="bk-bloom-gratitude-journal-corner" viewBox="-150 -300 270 300" aria-hidden="true"><Grown drawing={carnation} height={290} seed={1} line={1.2} /></svg>}
          <h2 id={`${id}-title`}>{title}</h2>
          <p className="bk-bloom-gratitude-journal-day">{day ? sayDay(day, { weekday: "long", day: "numeric", month: "long" }, locale) : "\u00A0"}</p>
          <label htmlFor={`${id}-text`}>{prompt || "Today"}</label>
          <textarea ref={area} id={`${id}-text`} rows={6} value={text} aria-invalid={Boolean(wrong) || undefined} aria-describedby={wrong || left < 100 ? `${id}-note` : undefined} onChange={(e) => { setText(e.target.value); setWrong(""); }} />
          {(wrong || left < 100) && <p id={`${id}-note`} role={wrong ? "alert" : undefined} data-bad={wrong || left < 0 ? "" : undefined}>{wrong || (left < 0 ? `${-left} characters too many.` : `${left} characters left.`)}</p>}
          {moods.length > 0 && <fieldset><legend>How was the day? <span>If you like</span></legend>{moods.map((m) => <label key={m}><input type="radio" name={`${id}-mood`} checked={mood === m} onClick={() => { if (mood === m) setMood(""); }} onChange={() => setMood(m)} /><span>{m}</span></label>)}</fieldset>}
          <div className="bk-bloom-gratitude-journal-do"><SolidButton type="submit">{old ? "Keep the change" : "Keep it"}</SolidButton>{old && <button type="button" className="bk-bloom-plain" onClick={clear}>Leave it as it was</button>}</div>
        </form>
        <div ref={list} tabIndex={-1} className="bk-bloom-gratitude-journal-old">
          <h3>Earlier pages</h3>
          {entries.length ? <ul>{visible.map((entry) => (
            <li key={entry.id} data-now={editing === entry.id || undefined}>
              <p className="bk-bloom-gratitude-journal-when"><time dateTime={entry.day}>{sayDay(entry.day, { weekday: "long", day: "numeric", month: "long" }, locale)}</time>{entry.mood && <span>{entry.mood}</span>}</p>
              <p className="bk-bloom-gratitude-journal-text">{entry.text}</p>
              {asking === entry.id ? <p role="alertdialog" aria-label="Delete this page">Delete this page for good? <button ref={ask} type="button" className="bk-bloom-plain" onClick={() => setAsking("")}>Keep it</button> <button type="button" className="bk-bloom-plain" onClick={() => { set((l) => l.filter((e) => e.id !== entry.id)); if (editing === entry.id) clear(); setAsking(""); setSaid("Deleted."); list.current?.focus(); }}>Delete it</button></p>
                : <p><button type="button" className="bk-bloom-plain" onClick={() => edit(entry)}>Change<span style={unseen}> the page from {sayDay(entry.day, { day: "numeric", month: "long" }, locale)}</span></button> <button type="button" className="bk-bloom-plain" onClick={() => setAsking(entry.id)}>Delete<span style={unseen}> the page from {sayDay(entry.day, { day: "numeric", month: "long" }, locale)}</span></button></p>}
            </li>))}</ul> : <p className="bk-bloom-gratitude-journal-none">The first page is still blank. One line is enough.</p>}
          {entries.length > shown && <button type="button" className="bk-bloom-plain" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${entries.length}`}</button>}
          {drawn && more && !entries.length && <svg viewBox="-150 -300 270 300" width="160" aria-hidden="true"><Grown drawing={carnation} growth={0.5} height={290} seed={4} line={1.4} /></svg>}
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

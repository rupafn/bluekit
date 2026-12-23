"use client";

import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { Grown } from "../../../bloom/bloom-plant";
import { waterlily } from "../../../bloom/plant-waterlily";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Select } from "../../../components/forms/select/select";
import { Textarea } from "../../../components/forms/textarea/textarea";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { unseen } from "../../block-kit";
import { sayDay, useBloom, useGrowth, useKept, useToday, type BloomProps } from "../../bloom-block";
import "./bloom-reading-progress.css";

export type ReadingStatus = "next" | "reading" | "resting" | "finished";
/** finished is a day, like 2027-01-16. */
export type ReadingRecord = { page: number; status: ReadingStatus; notes?: string; finished?: string };
type Props = BloomProps & {
  /** The title of the book. */
  book: string;
  /** Who wrote it. */
  author: string;
  /** The address of the cover. Without one, or if it doesn't load, a cover is drawn. */
  cover?: string;
  /** How many pages it has. */
  pages: number;
  /** How far along it is, if your own code keeps that. */
  record?: ReadingRecord;
  /** How far along it is to begin with, if the block keeps that. */
  defaultRecord?: ReadingRecord;
  /** Runs after every change. */
  onChange?: (record: ReadingRecord) => void;
  /** Keeps it in this browser, under this name. */
  saveAs?: string;
  /** Has a place for notes. */
  notes?: boolean;
  /** The language for dates, such as en-GB. */
  locale?: string;
};
const STATUS: { value: ReadingStatus; label: string }[] = [{ value: "next", label: "Up next" }, { value: "reading", label: "Reading" }, { value: "resting", label: "Put aside for now" }, { value: "finished", label: "Finished" }];

/** Checks a page number that someone typed. It gives the number, or says what's wrong with it. */
export function readPage(typed: string, pages: number): { page: number } | { error: string } {
  const words = typed.trim(), page = Number(words);
  if (!words) return { error: "Enter the page you're on." };
  if (!/^\d+$/.test(words)) return { error: "Enter a whole number, such as 120." };
  if (page > pages) return { error: `The book ends at page ${pages}.` };
  return { page };
}

export function BloomReadingProgress({ book, author, cover, pages: given, record, defaultRecord = { page: 0, status: "next" }, onChange, saveAs, notes = true, locale = "en-GB", ...look }: Props) {
  const id = useId(), { outer, drawn, still } = useBloom("bloom-reading-progress", look), today = useToday(), pages = Math.max(1, Math.round(given) || 1);
  const [now, set] = useKept<ReadingRecord>({ value: record, first: defaultRecord, onChange, saveAs, check: (s) => typeof (s as ReadingRecord)?.page === "number" });
  const [typed, setTyped] = useState(""), [wrong, setWrong] = useState(""), [broken, setBroken] = useState(""), [said, setSaid] = useState("");
  // Rounded down, so it only says 100% on the last page.
  const page = Math.min(pages, Math.max(0, now.page)), percent = Math.floor((page / pages) * 100), ribbon = useGrowth(page / pages, 1, still), left = pages - page;
  function change(next: Partial<ReadingRecord>) {
    const to = { ...now, ...next };
    if (next.status === "finished") Object.assign(to, { page: pages, finished: now.finished ?? today }); else if (next.page !== undefined) Object.assign(to, next.page >= pages ? { status: "finished", finished: now.finished ?? today } : { status: next.page > 0 ? "reading" : now.status === "finished" ? "next" : now.status, finished: undefined }); else if (next.status) Object.assign(to, { finished: undefined });
    set(to); return to;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const read = readPage(typed, pages), field = event.currentTarget.querySelector("input");
    if ("error" in read) { setWrong(read.error); field?.focus(); return; }
    const to = change({ page: read.page }); setTyped(""); setWrong(""); setSaid(to.status === "finished" ? `You've finished ${book}.` : `Page ${read.page} of ${pages}. ${Math.floor((read.page / pages) * 100)}%.`);
  }
  const has = cover && broken !== cover;
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-reading-progress-in">
        <div className="bk-bloom-reading-progress-book" style={{ "--read": ribbon } as CSSProperties}>
          {has ? <img src={cover} alt={`The cover of ${book}`} width={300} height={440} onError={() => setBroken(cover)} /> : <div className="bk-bloom-reading-progress-cover" aria-hidden="true"><b>{book}</b>{drawn && <svg viewBox="-140 -300 280 300"><Grown drawing={waterlily} height={290} seed={2} line={1.4} /></svg>}<span>{author}</span></div>}
          <i aria-hidden="true" />
        </div>
        <div className="bk-bloom-reading-progress-words">
          <h2 id={`${id}-title`}>{book}</h2>
          <p className="bk-bloom-reading-progress-by">{author}</p>
          <p className="bk-bloom-reading-progress-far"><b>{percent}%</b> <span>{now.status === "finished" ? `All ${pages} pages${now.finished ? `, finished on ${sayDay(now.finished, { day: "numeric", month: "long", year: "numeric" }, locale)}` : ""}` : page ? `Page ${page} of ${pages}, ${left} to go` : `${pages} pages`}</span></p>
          <progress className="bk-bloom-reading-progress-bar" value={page} max={pages} aria-label={`Read of ${book}`}>{percent}%</progress>
          <div className="bk-bloom-reading-progress-do">
            <form onSubmit={submit} noValidate><BasicInput label="I'm on page" inputMode="numeric" autoComplete="off" value={typed} placeholder={page ? String(page) : "0"} error={wrong} onChange={(e) => { setTyped(e.target.value); setWrong(""); }} /><SolidButton type="submit">Update</SolidButton></form>
            <Select label="It's" options={STATUS} value={now.status} onChange={(e) => { const status = e.target.value as ReadingStatus; change({ status }); setSaid(STATUS.find((s) => s.value === status)!.label); }} />
          </div>
          {notes && <Textarea label="Notes" rows={3} value={now.notes ?? ""} placeholder="A line to remember, or a page to come back to" onChange={(e) => set({ ...now, notes: e.target.value })} />}
        </div>
      </div>
      <p role="status" style={unseen}>{said}</p>
    </section>
  );
}

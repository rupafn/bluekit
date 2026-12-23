"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Grown } from "../../../bloom/bloom-plant";
import { WaxSealReveal } from "../../../bloom/motion/wax-seal-reveal/wax-seal-reveal";
import { lily } from "../../../bloom/plant-lily";
import { rose } from "../../../bloom/plant-rose";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { useFirstWrong, useSend, type Send } from "../../block-kit";
import { sayDay, useBloom, type BloomProps } from "../../bloom-block";
import "./bloom-invitation.css";

export type InvitationReply = { coming: boolean; name: string; message?: string };
export type InvitationEvent = { name: string; date: string; time?: string; ends?: string; place?: string; address?: string; about?: string };
type Props = BloomProps & {
  /** What it's called, such as a wedding, a birthday or a workshop. */
  event: string;
  /** The day, like 2027-05-15. */
  date: string;
  /** When it starts, like 15:00. */
  time?: string;
  /** When it ends, like 22:00. */
  ends?: string;
  /** Where it is. */
  place?: string;
  /** The street and the town. */
  address?: string;
  /** Where the map is. */
  mapHref?: string;
  /** Who's inviting. It goes above the name of the event. */
  host?: string;
  /** What the invitation says. */
  message?: ReactNode;
  /** What to wear. */
  dressCode?: string;
  /** The last day to answer, like 2027-04-20. */
  replyBy?: string;
  /** Runs when someone answers. Return { error } if it didn't work. Leave it out to hide the answer. */
  onReply?: Send<InvitationReply, "name">;
  /** Offers a file that any calendar can open. */
  calendar?: boolean;
  /** Who it's for. It's written on the envelope. */
  to?: string;
  /** One to three letters in the wax. */
  initials?: string;
  /** Puts it in an envelope, closed with wax. */
  envelope?: boolean;
  /** Whether it starts open. */
  defaultOpen?: boolean;
  /** Runs when the envelope is opened. */
  onOpen?: () => void;
  /** The language for the date, such as en-GB. */
  locale?: string;
};

const plain = (text: string) => text.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
/** Calendars want lines of 75 bytes at most, and a space where one carries on. */
const fold = (line: string) => { const bytes = new TextEncoder(); let out = "", size = 0; for (const c of line) { const long = bytes.encode(c).length; if (size + long > 73) { out += "\r\n "; size = 1; } out += c; size += long; } return out; };
/** An .ics file. Times have no zone, so they're read as local time where the event is. */
export function calendarFile({ name, date, time, ends, place, address, about }: InvitationEvent, stamp = new Date()) {
  const day = date.replaceAll("-", ""), at = (t: string) => `${day}T${t.replace(":", "")}00`, next = (by: number) => new Date(Date.parse(`${date}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10).replaceAll("-", "");
  // Without an end it takes two hours. One that ends before it starts goes on past midnight.
  const hour = time ? Number(time.slice(0, 2)) + 2 : 0, end = ends ?? (time ? `${String(hour % 24).padStart(2, "0")}${time.slice(2)}` : ""), late = time ? (ends ? ends <= time : hour >= 24) : false;
  const where = [place, address?.replace(/\n/g, ", ")].filter(Boolean).join(", ");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BlueKit//Invitation//EN", "BEGIN:VEVENT", `UID:${day}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}@invitation`, `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, "")}`, ...(time ? [`DTSTART:${at(time)}`, `DTEND:${late ? next(1) : day}T${end.replace(":", "")}00`] : [`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next(1)}`]), `SUMMARY:${plain(name)}`, ...(where ? [`LOCATION:${plain(where)}`] : []), ...(about ? [`DESCRIPTION:${plain(about)}`] : []), "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}

export function BloomInvitation({ event, date, time, ends, place, address, mapHref, host, message, dressCode, replyBy, onReply, calendar = true, to, initials = "B", envelope = true, defaultOpen = false, onOpen, locale = "en-GB", ...look }: Props) {
  const id = useId(), { outer, drawn, more, less, still } = useBloom("bloom-invitation", look), form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen), [flat, setFlat] = useState(!envelope), [coming, setComing] = useState<boolean>(), [name, setName] = useState(""), [words, setWords] = useState("");
  const { state, error, fields, setFields, run, reset, fixed } = useSend<InvitationReply, "name">(onReply ?? (() => {}), "Your answer didn't go through. Please try again."); useFirstWrong(form, fields);
  const say = (t: string) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(`2000-01-01T${t}:00Z`)), art = look.artSize ?? 1;
  async function send(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setFields({ name: "Tell us who's answering." });
    if (await run({ coming: Boolean(coming), name: name.trim(), ...(words.trim() ? { message: words.trim() } : {}) })) requestAnimationFrame(() => done.current?.focus());
  }
  function download() {
    const about = [typeof message === "string" ? message : "", dressCode ? `What to wear: ${dressCode}` : ""].filter(Boolean).join("\n"), url = URL.createObjectURL(new Blob([calendarFile({ name: event, date, time, ends, place, address, about })], { type: "text/calendar;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `${event.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "invitation"}.ics` }); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const paper = (
    <div ref={card} tabIndex={-1} className="bk-bloom-invitation-card">
      {drawn && <svg className="bk-bloom-invitation-top" viewBox="-60 0 120 78" aria-hidden="true"><g transform="translate(0 84) rotate(-6)"><Grown drawing={rose} height={88 * Math.min(1.1, art)} seed={2} line={0.7} /></g></svg>}
      {host && <p>{host}</p>}
      <h2 id={`${id}-title`}>{event}</h2>
      {message && <div className="bk-bloom-invitation-message">{message}</div>}
      <p className="bk-bloom-invitation-date"><span>{sayDay(date, { weekday: "long" }, locale)}</span><b>{Number(date.slice(8))}</b><span>{sayDay(date, { month: "long", year: "numeric" }, locale)}</span></p>
      {time && <p>{say(time)}{ends && ` to ${say(ends)}`}</p>}
      {(place || address) && <p className="bk-bloom-invitation-place">{place && <strong>{place}</strong>}{address && <span>{address}</span>}{mapHref && <a href={mapHref}>See the map</a>}</p>}
      {dressCode && <p className="bk-bloom-invitation-wear">{dressCode}</p>}
      {calendar && <button type="button" className="bk-bloom-plain" onClick={download}>Add it to my calendar</button>}
      {drawn && more && <svg className="bk-bloom-invitation-side" viewBox="-90 -200 180 200" aria-hidden="true"><Grown drawing={lily} height={190 * Math.min(1.1, art)} seed={4} line={0.8} /></svg>}
    </div>
  );
  const answer = onReply && (state === "sent"
    ? <div ref={done} tabIndex={-1} role="status" className="bk-bloom-invitation-done"><p>{coming ? `See you there, ${name.trim()}.` : `Thank you for telling us, ${name.trim()}. We'll miss you.`}</p><button type="button" className="bk-bloom-plain" onClick={reset}>Change my answer</button></div>
    : <form ref={form} onSubmit={send} noValidate>
        <fieldset><legend><b>Will you come?</b>{replyBy && <span> Please answer by {sayDay(replyBy, { day: "numeric", month: "long" }, locale)}.</span>}</legend>
          {([[true, "I'll be there"], [false, "I can't make it"]] as const).map(([value, label]) => <label key={label}><input type="radio" name={`${id}-coming`} checked={coming === value} onChange={() => setComing(value)} /><span>{label}</span></label>)}
        </fieldset>
        {coming !== undefined && <div className="bk-bloom-invitation-who">
          {error && <NoteAlert tone="error" title="Not sent">{error}</NoteAlert>}
          <BasicInput label="Your name" name="name" autoComplete="name" value={name} error={fields.name} onChange={(e) => { setName(e.target.value); fixed("name"); }} />
          <BasicInput label={coming ? "Anything we should know? (optional)" : "A few words for them (optional)"} name="message" value={words} maxLength={240} onChange={(e) => setWords(e.target.value)} />
          <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : "Send my answer"}</SolidButton>
        </div>}
      </form>);
  return (
    <section {...outer} aria-label={flat || open ? undefined : `An invitation${to ? ` for ${to}` : ""}`} aria-labelledby={flat || open ? `${id}-title` : undefined} data-less={less || undefined}>
      {drawn && !less && <div className="bk-bloom-invitation-garden" aria-hidden="true"><svg viewBox="-130 -500 270 500"><Grown drawing={lily} height={490} seed={4} line={1.3} /></svg><svg viewBox="-140 -500 270 500"><Grown drawing={rose} height={440} seed={2} line={1.3} /></svg></div>}
      <div className="bk-bloom-invitation-in">
        {flat ? paper : <>
          <WaxSealReveal initials={initials} to={to} open={open} onOpenChange={(now) => { setOpen(now); if (now) onOpen?.(); }} label="Break the seal and open the invitation" reducedMotion={still ? "always" : "user"} duration={look.motion === "gentle" ? 1.6 : 3.4}>{paper}</WaxSealReveal>
          {!open && <button type="button" className="bk-bloom-plain" onClick={() => { setFlat(true); onOpen?.(); requestAnimationFrame(() => card.current?.focus()); }}>Read it without the envelope</button>}
        </>}
        {(flat || open) && answer}
      </div>
    </section>
  );
}

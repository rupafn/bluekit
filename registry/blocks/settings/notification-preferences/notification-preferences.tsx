"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { OutlineButton } from "../../../components/buttons/outline-button/outline-button";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Select } from "../../../components/forms/select/select";
import { Switch } from "../../../components/forms/switch/switch";
import { block, unseen, useSend, type BlockProps, type Send } from "../../block-kit";
import "./notification-preferences.css";

export type NotificationItem = { id: string; name: string; about: string; /** Leave one out if it can't be sent that way. */ email?: boolean; push?: boolean; /** Always sent, such as security messages. */ always?: boolean };
export type NotificationGroup = { name: string; items: NotificationItem[] };
export type NotificationValues = { items: Record<string, { email?: boolean; push?: boolean }>; frequency?: string };
type Props = BlockProps & {
  /** What people can be told about, in groups. Leave optional marketing off. */
  groups: NotificationGroup[];
  /** Saves them. Return { error } if it didn't work. */
  onSave: Send<NotificationValues>;
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** How often emails can come. Leave it out to skip the question. */
  frequencies?: { value: string; label: string }[];
  /** The one chosen to begin with. */
  frequency?: string;
};

const read = (groups: NotificationGroup[]) => Object.fromEntries(groups.flatMap((g) => g.items).map(({ id, email, push }) => [id, { ...(email !== undefined ? { email } : {}), ...(push !== undefined ? { push } : {}) }]));

export function NotificationPreferences({ groups, onSave, title = "Notifications", about, frequencies, frequency = frequencies?.[0]?.value, ...look }: Props) {
  const id = useId(), [saved, setSaved] = useState<NotificationValues>(() => ({ items: read(groups), frequency })), [now, setNow] = useState(saved);
  const { state, error, run, reset } = useSend(onSave, "Your choices weren't saved. They're still here, so you can try again."), changed = JSON.stringify(now) !== JSON.stringify(saved);
  const set = (item: string, way: "email" | "push", on: boolean) => { setNow({ ...now, items: { ...now.items, [item]: { ...now.items[item], [way]: on } } }); if (state === "sent") reset(); };
  const mail = Object.values(now.items).some((i) => i.email);
  async function submit(event: FormEvent) { event.preventDefault(); if (changed && (await run(now))) setSaved(now); }
  const cell = (item: NotificationItem, way: "email" | "push", word: string) => <td>{item[way] === undefined ? <span className="bk-notification-preferences-none"><span style={unseen}>Not sent by {word}</span></span> : item.always ? <span className="bk-notification-preferences-always">Always</span> : <Switch label={`${item.name}, by ${word}`} checked={Boolean(now.items[item.id]?.[way])} onChange={(e) => set(item.id, way, e.target.checked)} />}</td>;
  return (
    <section {...block("notification-preferences", look)} aria-labelledby={`${id}-title`}>
      <form onSubmit={submit}>
        <header><h2 id={`${id}-title`}>{title}</h2>{about && <p>{about}</p>}</header>
        {error && <NoteAlert tone="error" title="Not saved">{error}</NoteAlert>}
        <table>
          <thead><tr><td /><th scope="col">Email</th><th scope="col">Push</th></tr></thead>
          {groups.map((group) => <tbody key={group.name}><tr><th scope="rowgroup" colSpan={3}>{group.name}</th></tr>{group.items.map((item) => <tr key={item.id}><th scope="row">{item.name}<small>{item.about}</small></th>{cell(item, "email", "email")}{cell(item, "push", "push notification")}</tr>)}</tbody>)}
        </table>
        {frequencies && frequencies.length > 0 && <Select label="How often should emails come?" options={frequencies} value={now.frequency} disabled={!mail} hint={mail ? "Anything marked Always comes right away." : "You have every optional email turned off."} onChange={(e) => { setNow({ ...now, frequency: e.target.value }); if (state === "sent") reset(); }} />}
        <footer>
          <p role="status">{state === "sending" ? "Saving" : changed ? "You have changes that aren't saved." : state === "sent" ? "Saved." : ""}</p>
          <OutlineButton disabled={!changed || state === "sending"} onClick={() => { setNow(saved); reset(); }}>Undo changes</OutlineButton>
          <SolidButton type="submit" disabled={!changed} aria-disabled={state === "sending" || undefined}>Save preferences</SolidButton>
        </footer>
      </form>
    </section>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { NoteAlert } from "../../../components/alerts/note-alert/note-alert";
import { OutlineButton } from "../../../components/buttons/outline-button/outline-button";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { Avatar } from "../../../components/display/avatar/avatar";
import { Textarea } from "../../../components/forms/textarea/textarea";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./profile-settings.css";

export type Profile = { name: string; email: string; bio?: string; avatar?: string };
/** picture is a new file, null if it was removed, or missing if it's the same. */
export type ProfileChange = Profile & { picture?: File | null };
type Props = BlockProps & {
  /** What's saved now. */
  profile: Profile;
  /** Saves it. Return { error } or { fields } if it didn't work. */
  onSave: Send<ProfileChange, "name" | "email" | "bio">;
  /** The heading. */
  title?: string;
  /** Who can see this. */
  about?: ReactNode;
  /** Asks for a few words about the person. */
  bio?: boolean;
  /** The most characters in those words. */
  maxBio?: number;
  /** The largest picture, in megabytes. */
  maxPicture?: number;
};

const TYPES = ["image/png", "image/jpeg", "image/webp"];

export function ProfileSettings({ profile, onSave, title = "Your profile", about, bio = true, maxBio = 240, maxPicture = 4, ...look }: Props) {
  const id = useId(), form = useRef<HTMLFormElement>(null), picker = useRef<HTMLInputElement>(null), [saved, setSaved] = useState(profile), [now, setNow] = useState(profile), [picture, setPicture] = useState<File | null>(), [problem, setProblem] = useState("");
  const { state, error, fields, setFields, run, reset, fixed } = useSend(onSave, "Your changes weren't saved. They're still here, so you can try again.");
  useFirstWrong(form, fields);
  // A picture people choose stays on their device until they save. Its address is let go afterwards.
  const own = useRef<string>(undefined);
  useEffect(() => () => { if (own.current) URL.revokeObjectURL(own.current); }, []);
  const changed = picture !== undefined || (["name", "email", "bio"] as const).some((key) => (now[key] ?? "") !== (saved[key] ?? "")), over = (now.bio ?? "").length - maxBio;
  const set = (key: "name" | "email" | "bio") => (event: { target: { value: string } }) => { setNow({ ...now, [key]: event.target.value }); fixed(key); if (state === "sent") reset(); };
  function choose(file?: File) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setProblem("Choose a PNG, JPEG or WebP picture.");
    if (file.size > maxPicture * 1024 * 1024) return setProblem(`That picture is ${(file.size / 1024 / 1024).toFixed(1)} MB. The most is ${maxPicture} MB.`);
    if (own.current) URL.revokeObjectURL(own.current);
    own.current = URL.createObjectURL(file); setProblem(""); setPicture(file); setNow({ ...now, avatar: own.current }); if (state === "sent") reset();
  }
  function cancel() { setNow(saved); setPicture(undefined); setProblem(""); reset(); }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!changed) return;
    const wrong = { ...(now.name.trim() ? {} : { name: "Enter the name people should see." }), ...(isEmail(now.email) ? {} : { email: "That address isn't complete. It should look like ada@example.com." }), ...(over > 0 ? { bio: `That's ${over} characters too long.` } : {}) };
    if (Object.keys(wrong).length) return setFields(wrong);
    const next = { ...now, name: now.name.trim(), email: now.email.trim() };
    if (await run({ ...next, ...(picture !== undefined ? { picture } : {}) })) { setSaved(next); setNow(next); setPicture(undefined); }
  }
  return (
    <section {...block("profile-settings", look)} aria-labelledby={`${id}-title`}>
      <form ref={form} onSubmit={submit} noValidate>
        <header><h2 id={`${id}-title`}>{title}</h2>{about && <p>{about}</p>}</header>
        {error && <NoteAlert tone="error" title="Not saved">{error}</NoteAlert>}
        <div className="bk-profile-settings-row">
          <h3>Picture</h3>
          <div className="bk-profile-settings-picture">
            <Avatar name={now.name || "?"} src={now.avatar} size={72} />
            <div><div><OutlineButton aria-describedby={`${id}-files`} onClick={() => picker.current?.click()}>{now.avatar ? "Change picture" : "Add a picture"}</OutlineButton>{now.avatar && <button type="button" onClick={() => { setPicture(saved.avatar ? null : undefined); setNow({ ...now, avatar: undefined }); if (state === "sent") reset(); }}>Remove</button>}</div>
              <p id={`${id}-files`} data-bad={problem ? "" : undefined} role={problem ? "alert" : undefined}>{problem || `PNG, JPEG or WebP, up to ${maxPicture} MB.`}</p></div>
            <input ref={picker} type="file" accept={TYPES.join(",")} hidden onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        </div>
        <div className="bk-profile-settings-row"><h3>Name and address</h3><div>
          <BasicInput label="Name" name="name" autoComplete="name" value={now.name} error={fields.name} onChange={set("name")} />
          <BasicInput label="Email" type="email" name="email" autoComplete="email" inputMode="email" value={now.email} error={fields.email} hint={now.email !== saved.email ? "We'll send a message to the new address before we change it." : undefined} onChange={set("email")} />
        </div></div>
        {bio && <div className="bk-profile-settings-row"><h3>About you</h3><div><Textarea label="A few words" name="bio" rows={4} value={now.bio ?? ""} error={fields.bio} hint={over > 0 ? `${over} characters too many.` : `${-over} characters left.`} onChange={set("bio")} /></div></div>}
        <footer>
          <p role="status">{state === "sending" ? "Saving" : changed ? "You have changes that aren't saved." : state === "sent" ? "Saved." : ""}</p>
          <OutlineButton disabled={!changed || state === "sending"} onClick={cancel}>Cancel</OutlineButton>
          <SolidButton type="submit" disabled={!changed} aria-disabled={state === "sending" || undefined}>Save changes</SolidButton>
        </footer>
      </form>
    </section>
  );
}

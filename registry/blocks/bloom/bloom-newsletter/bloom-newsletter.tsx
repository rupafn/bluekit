"use client";

import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Grown, type Drawing } from "../../../bloom/bloom-plant";
import { carnation } from "../../../bloom/plant-carnation";
import { cosmos } from "../../../bloom/plant-cosmos";
import { daisy } from "../../../bloom/plant-daisy";
import { violet } from "../../../bloom/plant-violet";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { isEmail, useFirstWrong, useSend, type Send } from "../../block-kit";
import { useBloom, useGrowth, type BloomProps } from "../../bloom-block";
import "./bloom-newsletter.css";

type Props = BloomProps & {
  /** Runs when the address looks right. Return { error } or { fields } if it didn't work. */
  onSubscribe: Send<{ email: string }, "email">;
  /** The heading. */
  title?: string;
  /** What people get, and how often. */
  about?: ReactNode;
  /** The words on the button. */
  submitText?: string;
  /** What happens to the address. */
  privacy?: ReactNode;
  /** The heading once it has worked. */
  successTitle?: string;
  /** What comes next, once it has worked. */
  successText?: ReactNode;
  /** Which plants grow, from left to right. Take them from their own files, such as plant-rose. */
  plants?: Drawing[];
  /** The colour of the petals. Leave it out to use --bloom-petal. */
  petals?: string;
};
const SPOTS: { x: number; height: number }[] = [{ x: 62, height: 210 }, { x: 158, height: 296 }, { x: 262, height: 236 }, { x: 340, height: 168 }];
const START = 0.62, BED = [violet, cosmos, carnation, daisy];

export function BloomNewsletter({ onSubscribe, title = "Letters from the garden", about = "What's in flower, what to sow and what went wrong. One letter on the first Sunday of the month.", submitText = "Send me the letters", privacy = "Only the letter, and nobody else gets your address. Every one has a link to stop.", successTitle = "The first one is on its way", successText = "Look for a message from us and confirm your address, so we know it's really you.", plants = BED, petals, ...look }: Props) {
  const id = useId(), form = useRef<HTMLFormElement>(null), [email, setEmail] = useState(""), { outer, drawn, less, still } = useBloom("bloom-newsletter", look);
  const { state, error, fields, setFields, run, fixed } = useSend(onSubscribe, "That didn't go through, and your address wasn't saved. Please try again."), sent = state === "sent";
  useFirstWrong(form, fields);
  // The bed is in bud at first. It comes into flower once, when someone signs up.
  const open = useGrowth(sent ? 1 : START, 2.2, still), art = look.artSize ?? 1;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setFields({ email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." });
    void run({ email: email.trim() });
  }
  return (
    <section {...outer} style={{ ...(petals ? { "--p-petal": petals } : {}), ...outer.style } as CSSProperties} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-newsletter-in">
        <div className="bk-bloom-newsletter-words" aria-live="polite">
          <h2 id={`${id}-title`}>{sent ? successTitle : title}</h2>
          <p>{sent ? successText : about}</p>
          {!sent && <form ref={form} onSubmit={submit} noValidate>
            <BasicInput label="Email" type="email" name="email" autoComplete="email" value={email} error={fields.email || error} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
            <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : submitText}</SolidButton>
            {privacy && <p className="bk-bloom-newsletter-privacy">{privacy}</p>}
          </form>}
        </div>
        {drawn && <svg viewBox="0 0 400 330" aria-hidden="true">{plants.slice(0, less ? 2 : 4).map((drawing, i) => <g key={i} transform={`translate(${SPOTS[i].x + (less ? 90 : 0)} 332)`}><Grown drawing={drawing} seed={i + 2} growth={open} height={SPOTS[i].height * Math.min(1.1, art)} line={1.1} /></g>)}</svg>}
      </div>
    </section>
  );
}

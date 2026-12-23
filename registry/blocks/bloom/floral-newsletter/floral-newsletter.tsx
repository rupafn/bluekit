"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Plant, type PlantKind } from "../../../bloom/bloom-plants";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { block, isEmail, useFirstWrong, useSend, type BlockProps, type Send } from "../../block-kit";
import "./floral-newsletter.css";

type Props = BlockProps & {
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
  /** Which plants grow, from left to right. */
  plants?: ("cosmos" | "daisy" | "violet" | "rose" | "carnation" | "chrysanthemum" | "lily" | "daffodil" | "gladiolus" | "holly" | "morningglory" | "waterlily")[];
  /** The colour of the petals. Leave it out to use --bloom-petal. */
  petals?: string;
};
const BED: { x: number; height: number }[] = [{ x: 62, height: 210 }, { x: 158, height: 296 }, { x: 262, height: 236 }, { x: 340, height: 168 }];
const START = 0.62;

export function FloralNewsletter({ onSubscribe, title = "Letters from the garden", about = "What's in flower, what to sow and what went wrong. One letter on the first Sunday of the month.", submitText = "Send me the letters", privacy = "Only the letter, and nobody else gets your address. Every one has a link to stop.", successTitle = "The first one is on its way", successText = "Look for a message from us and confirm your address, so we know it's really you.", plants = ["violet", "cosmos", "carnation", "daisy"], petals, ...look }: Props) {
  const id = useId(), form = useRef<HTMLFormElement>(null), [email, setEmail] = useState(""), [open, setOpen] = useState(START);
  const { state, error, fields, setFields, run, fixed } = useSend(onSubscribe, "That didn't go through, and your address wasn't saved. Please try again."), sent = state === "sent", still = look.motion === "none";
  useFirstWrong(form, fields);
  // The bed is in bud at first. It comes into flower once, when someone signs up.
  useEffect(() => {
    if (!sent) return;
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) return setOpen(1);
    let frame = 0, start = 0;
    const grow = (time: number) => { start ||= time; const t = Math.min(1, (time - start) / 2200); setOpen(START + (1 - START) * (1 - (1 - t) ** 3)); if (t < 1) frame = requestAnimationFrame(grow); };
    frame = requestAnimationFrame(grow);
    return () => cancelAnimationFrame(frame);
  }, [sent, still]);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setFields({ email: email.trim() ? "That address isn't complete. It should look like ada@example.com." : "Enter your email address." });
    void run({ email: email.trim() });
  }
  const outer = block("floral-newsletter", look);
  return (
    <section {...outer} style={{ ...(petals ? { "--bloom-petal": petals } : {}), ...outer.style }} aria-labelledby={`${id}-title`}>
      <div className="bk-floral-newsletter-in">
        <div className="bk-floral-newsletter-words" aria-live="polite">
          <h2 id={`${id}-title`}>{sent ? successTitle : title}</h2>
          <p>{sent ? successText : about}</p>
          {!sent && <form ref={form} onSubmit={submit} noValidate>
            <BasicInput label="Email" type="email" name="email" autoComplete="email" value={email} error={fields.email || error} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} />
            <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : submitText}</SolidButton>
            {privacy && <p className="bk-floral-newsletter-privacy">{privacy}</p>}
          </form>}
        </div>
        <svg viewBox="0 0 400 330" aria-hidden="true">{plants.slice(0, 4).map((kind, i) => <g key={i} transform={`translate(${BED[i].x} 332)`}><Plant kind={kind as PlantKind} seed={i + 2} growth={open} height={BED[i].height} line={1.1} /></g>)}</svg>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, type FormEvent } from "react";
import { BasicInput } from "../registry/components/inputs/basic-input/basic-input";
import { SolidButton } from "../registry/components/buttons/solid-button/solid-button";

const WRONG: Record<string, string> = {
  email: "That address doesn't look complete. Check it, such as ada@example.com.",
  wait: "That's a lot of tries. Wait a minute, then try again.",
};
const DOWN = "Your address wasn't saved, because sign-up isn't working right now. Please try again later.";

/** The sign-up form. It uses BlueKit's own input and button. */
export function EarlyBirds() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle"), [error, setError] = useState(""), [email, setEmail] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const fail = (words: string) => { setState("idle"); setError(words); form.current?.querySelector("input")?.focus(); };
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const company = new FormData(event.currentTarget).get("company");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(email.trim())) return fail(WRONG.email);
    setError(""); setState("sending");
    try {
      const reply = await fetch("/early", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, company }) });
      if (reply.ok) return setState("done");
      fail(WRONG[(await reply.json().catch(() => ({}))).error] ?? DOWN);
    } catch { fail("You seem to be offline. Check your connection, then try again."); }
  }
  return (
    <div className="early-form" aria-live="polite">
      {state === "done" ? <p className="early-done"><strong>You're on the list.</strong> We'll write to {email.trim()} when the first blocks are ready.</p> : (
        <form ref={form} onSubmit={send} noValidate>
          <BasicInput label="Email" type="email" name="email" autoComplete="email" placeholder="ada@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <label className="early-trap" aria-hidden="true">Company <input name="company" tabIndex={-1} autoComplete="off" /></label>
          <SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Signing up" : "Sign me up"}</SolidButton>
        </form>
      )}
    </div>
  );
}

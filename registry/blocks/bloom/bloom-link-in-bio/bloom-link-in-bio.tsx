"use client";

import { useId, useState, type ReactNode } from "react";
import { FlowerHead } from "../../../bloom/bloom-flower";
import { Grown } from "../../../bloom/bloom-plant";
import { Stamp } from "../../../bloom/bloom-stamp";
import { morningglory } from "../../../bloom/plant-morningglory";
import { violet } from "../../../bloom/plant-violet";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { BasicInput } from "../../../components/inputs/basic-input/basic-input";
import { isEmail, useSend, type Send } from "../../block-kit";
import { useBloom, type BloomProps } from "../../bloom-block";
import "./bloom-link-in-bio.css";

export type BioLink = { text: string; href: string; /** A few more words, such as what's new there. */ note?: string; /** Your own icon. The words stay, so it's only decoration. */ icon?: ReactNode };
type Props = BloomProps & {
  /** Your name, or what you go by. */
  name: string;
  /** One or two sentences about you. */
  bio?: ReactNode;
  /** The address of your photo. */
  photo?: string;
  /** What the photo shows. */
  photoAlt?: string;
  /** Your links, the most important first. */
  links: BioLink[];
  /** One link that stands out, such as what you made last. */
  featured?: BioLink & { image?: string; imageAlt?: string };
  /** Runs when someone leaves an address. Return { error } if it didn't work. Leave it out to hide the field. */
  onSubscribe?: Send<{ email: string }, "email">;
  /** What they'd be signing up for. */
  subscribeLabel?: string;
  /** How it's arranged. */
  layout?: "botanical" | "editorial" | "stationery";
  /** Something of your own to draw. */
  art?: ReactNode;
};

export function BloomLinkInBio({ name, bio, photo, photoAlt = "", links, featured, onSubscribe, subscribeLabel = "Letters by email", layout = "botanical", art, ...look }: Props) {
  const id = useId(), { outer, drawn, less } = useBloom("bloom-link-in-bio", look), [email, setEmail] = useState("");
  const { state, error, fields, setFields, run, fixed } = useSend<{ email: string }, "email">(onSubscribe ?? (() => {}), "That didn't go through. Please try again.");
  const face = photo ? <img className="bk-bloom-link-in-bio-photo" src={photo} alt={photoAlt} width={120} height={120} /> : null;
  const row = (link: BioLink) => <li key={link.href}><a href={link.href}>{link.icon && <span className="bk-bloom-link-in-bio-icon" aria-hidden="true">{link.icon}</span>}<span><b>{link.text}</b>{link.note && <small>{link.note}</small>}</span></a></li>;
  return (
    <section {...outer} data-layout={layout} aria-labelledby={`${id}-name`}>
      <div className="bk-bloom-link-in-bio-in">
        <header>
          {layout === "stationery" && drawn ? <Stamp className="bk-bloom-link-in-bio-stamp" photo={photo} photoAlt={photoAlt}><g transform="translate(0 -4) scale(0.4)"><FlowerHead kind="blossom" line={3} duration={0} /></g></Stamp> : face}
          <h1 id={`${id}-name`}>{name}</h1>
          {bio && <div className="bk-bloom-link-in-bio-bio">{typeof bio === "string" ? <p>{bio}</p> : bio}</div>}
          {drawn && layout === "editorial" && (art ?? <svg className="bk-bloom-link-in-bio-art" viewBox="-190 -500 330 500" aria-hidden="true"><Grown drawing={violet} height={490} seed={2} line={1.5} /></svg>)}
        </header>
        <div>
          {featured && <a className="bk-bloom-link-in-bio-featured" href={featured.href}>{featured.image && <img src={featured.image} alt={featured.imageAlt ?? ""} width={480} height={300} loading="lazy" />}<span><b>{featured.text}</b>{featured.note && <small>{featured.note}</small>}</span></a>}
          <ul>{links.map(row)}</ul>
          {onSubscribe && (state === "sent" ? <p role="status" className="bk-bloom-link-in-bio-done">Thank you. Look for a message to confirm it.</p> : <form noValidate onSubmit={(e) => { e.preventDefault(); if (!isEmail(email)) { setFields({ email: "Enter your whole address, such as ada@example.com." }); e.currentTarget.querySelector("input")?.focus(); return; } void run({ email: email.trim() }); }}>
            <BasicInput label={subscribeLabel} type="email" autoComplete="email" inputMode="email" value={email} error={fields.email || error} onChange={(e) => { setEmail(e.target.value); fixed("email"); }} /><SolidButton type="submit" aria-disabled={state === "sending" || undefined}>{state === "sending" ? "Sending" : "Sign up"}</SolidButton>
          </form>)}
        </div>
      </div>
      {drawn && layout === "botanical" && (art ?? <div className="bk-bloom-link-in-bio-garden" aria-hidden="true"><svg viewBox="-116 -500 366 500"><Grown drawing={morningglory} height={480} seed={3} line={1.3} /></svg>{!less && <svg viewBox="-124 -500 320 500"><Grown drawing={violet} height={420} seed={2} line={1.3} /></svg>}</div>)}
    </section>
  );
}

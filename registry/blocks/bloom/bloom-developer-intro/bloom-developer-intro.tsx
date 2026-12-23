"use client";

import { useId, useRef, type ReactNode } from "react";
import { Grown } from "../../../bloom/bloom-plant";
import { cosmos } from "../../../bloom/plant-cosmos";
import { useBloom, useGrowth, useSeen, type BloomProps } from "../../bloom-block";
import "./bloom-developer-intro.css";

type Props = BloomProps & {
  /** Your name. */
  name: string;
  /** What you do, such as Front-end engineer. */
  role: string;
  /** A few sentences about you. */
  bio: ReactNode;
  /** The address of a photo. Without one, the drawing takes its place. */
  photo?: string;
  /** What the photo shows. Needed with a photo. */
  photoAlt?: string;
  /** Something of your own to draw, in place of the plant. */
  art?: ReactNode;
  /** What you're working on now. */
  now?: ReactNode;
  /** What you work with. */
  stack?: string[];
  /** Your GitHub page. */
  github?: string;
  /** Your LinkedIn page. */
  linkedin?: string;
  /** Other places, such as a blog. */
  links?: { text: string; href: string }[];
  /** Where people write to you, such as mailto:ines@example.com. */
  contactHref: string;
  /** The words on that button. */
  contactText?: string;
  /** Where your CV is. Leave it out to hide the link. */
  cvHref?: string;
  /** The words on that link. Say the kind of file and its size. */
  cvText?: string;
};

export function BloomDeveloperIntro({ name, role, bio, photo, photoAlt = "", art, now, stack = [], github, linkedin, links = [], contactHref, contactText = "Write to me", cvHref, cvText = "Download my CV", ...look }: Props) {
  const id = useId(), { outer, drawn, more, still } = useBloom("bloom-developer-intro", look), picture = useRef<HTMLDivElement>(null), seen = useSeen(picture, still), growth = useGrowth(seen ? 1 : 0.12, 2.6, still);
  const places = [...(github ? [{ text: "GitHub", href: github }] : []), ...(linkedin ? [{ text: "LinkedIn", href: linkedin }] : []), ...links];
  return (
    <section {...outer} aria-labelledby={`${id}-name`} data-photo={photo ? "" : undefined}>
      <div className="bk-bloom-developer-intro-in">
        <h1 id={`${id}-name`}>{name}</h1>
        {(photo || drawn) && <div ref={picture} className="bk-bloom-developer-intro-picture">
          {photo && <img src={photo} alt={photoAlt} width={480} height={600} />}
          {drawn && (art ?? <svg viewBox="-205 -500 390 500" aria-hidden="true"><Grown drawing={cosmos} growth={growth} height={490} seed={1} line={1.5} />{more && <g transform="translate(96 0)"><Grown drawing={cosmos} growth={growth} height={300} seed={6} line={1.3} /></g>}</svg>)}
        </div>}
        <div className="bk-bloom-developer-intro-words">
          <p className="bk-bloom-developer-intro-role">{role}</p>
          <div>{typeof bio === "string" ? <p>{bio}</p> : bio}</div>
          <p className="bk-bloom-developer-intro-do"><a className="bk-bloom-developer-intro-go" href={contactHref}>{contactText}</a>{cvHref && <a href={cvHref} download>{cvText}</a>}</p>
        </div>
        <dl>
          {now && <div><dt>Now</dt><dd>{now}</dd></div>}
          {stack.length > 0 && <div><dt>Works with</dt><dd><ul>{stack.map((s) => <li key={s}>{s}</li>)}</ul></dd></div>}
          {places.length > 0 && <div><dt>Find me</dt><dd><ul>{places.map((p) => <li key={p.href}><a href={p.href}>{p.text}</a></li>)}</ul></dd></div>}
        </dl>
      </div>
    </section>
  );
}

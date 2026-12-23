"use client";

import { useId, useRef, type ReactNode } from "react";
import { FlowerHead, Leaf, type FlowerKind } from "../../../bloom/bloom-flower";
import { useBloom, useGrowth, useSeen, type BloomProps } from "../../bloom-block";
import "./bloom-career-timeline.css";

export type CareerStep = {
  /** What it was, such as a role, a degree or a project. */
  title: string;
  /** Where, such as a company or a school. */
  place?: string;
  /** When, as you'd say it, such as 2021 to 2024. */
  when: string;
  kind?: "work" | "education" | "project" | "milestone";
  about?: ReactNode;
  /** More, for people who want it. It folds away. */
  details?: string[];
  link?: { text: string; href: string };
};
type Props = BloomProps & {
  /** The steps, the newest first. */
  steps: CareerStep[];
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** The words for each kind. They say what a flower or a leaf stands for. */
  names?: Partial<Record<"work" | "education" | "project" | "milestone", string>>;
  /** The words that open the details. */
  moreText?: string;
};
const NAMES = { work: "Work", education: "Education", project: "Project", milestone: "Milestone" }, HEADS: Record<string, FlowerKind> = { work: "blossom", education: "daisy", milestone: "cosmos" };

/** One step, with the piece of stem beside it. A step bends to one side and comes back, so the pieces join whatever their height. */
function Step({ step, at, last, names, moreText, drawn, less, still }: { step: CareerStep; at: number; last: boolean; names: Record<string, string>; moreText: string; drawn: boolean; less: boolean; still: boolean }) {
  const host = useRef<HTMLLIElement>(null), seen = useSeen(host, still), growth = useGrowth(seen ? 1 : 0, 1.1, still), side = at % 2 ? -1 : 1, kind = step.kind ?? "work", head = HEADS[kind];
  return (
    <li ref={host} data-kind={kind}>
      {drawn ? <div className="bk-bloom-career-timeline-stem" aria-hidden="true">
        <svg viewBox="0 0 60 100" preserveAspectRatio="none"><path d={`M30 0C${30 + side * 15} 30 ${30 - side * 15} 68 30 ${last ? 92 : 100}`} pathLength={1} strokeDasharray={growth < 1 ? `${growth.toFixed(3)} 2` : undefined} /></svg>
        <svg viewBox="-36 -36 72 72">{growth > 0 && (head && !(less && kind !== "milestone") ? <g transform={`scale(${(0.18 * (kind === "milestone" ? 1.3 : 1)).toFixed(3)})`}><FlowerHead kind={head} seed={at + 2} open={Math.max(0, growth * 1.6 - 0.6)} duration={0} line={5} /></g> : [1, -1].map((s) => <g key={s} transform={`rotate(${s * (18 + 42 * growth)}) scale(${(0.2 + 0.8 * growth).toFixed(3)})`}><Leaf length={30} width={9} line={0.8} /></g>))}</svg>
      </div> : <span className="bk-bloom-career-timeline-dot" aria-hidden="true" />}
      <p className="bk-bloom-career-timeline-when">{step.when}<span>{names[kind]}</span></p>
      <div className="bk-bloom-career-timeline-what">
        <h3>{step.title}</h3>
        {step.place && <p className="bk-bloom-career-timeline-place">{step.place}</p>}
        {step.about && <div>{typeof step.about === "string" ? <p>{step.about}</p> : step.about}</div>}
        {step.details && step.details.length > 0 && <details><summary>{moreText}</summary><ul>{step.details.map((d) => <li key={d}>{d}</li>)}</ul></details>}
        {step.link && <p className="bk-bloom-career-timeline-link"><a href={step.link.href}>{step.link.text}</a></p>}
      </div>
    </li>
  );
}

export function BloomCareerTimeline({ steps, title = "How I got here", about, names, moreText = "What I did there", ...look }: Props) {
  const id = useId(), { outer, drawn, less, still } = useBloom("bloom-career-timeline", look);
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-career-timeline-in">
        <header><h2 id={`${id}-title`}>{title}</h2>{about && <div className="bk-bloom-career-timeline-about">{about}</div>}</header>
        <ol>{steps.map((step, i) => <Step key={`${step.title}${step.when}`} step={step} at={i} last={i === steps.length - 1} names={{ ...NAMES, ...names }} moreText={moreText} drawn={drawn} less={less} still={still} />)}</ol>
      </div>
    </section>
  );
}

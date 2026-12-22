import type { ReactNode } from "react";
import "./steps.css";

type Props = {
  steps: { title: ReactNode; text?: ReactNode }[];
  /** The step people are on. The first one is 1. */
  current: number;
  className?: string;
};

export function Steps({ steps, current, className = "" }: Props) {
  return (
    <div className={`bk-steps ${className}`.trim()}>
      <ol>
        {steps.map((step, i) => {
          const state = i + 1 < current ? "done" : i + 1 === current ? "now" : "next";
          return (
            <li key={i} data-state={state} aria-current={state === "now" ? "step" : undefined}>
              <span className="bk-steps-mark">{state === "done" ? <svg viewBox="0 0 16 16" role="img" aria-label="Done"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
              <div><strong>{step.title}</strong>{step.text && <p>{step.text}</p>}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

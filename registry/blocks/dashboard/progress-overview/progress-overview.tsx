import { useId, type ReactNode } from "react";
import { Progress } from "../../../components/display/progress/progress";
import { block, Icon, money, unseen, type BlockProps } from "../../block-kit";
import "./progress-overview.css";

type Props = BlockProps & {
  /** What it's about, such as Library roof fund. */
  title: string;
  /** How far it is. Money is in the smallest unit, such as cents. */
  value: number;
  /** Where it's going. */
  target: number;
  /** A line under the heading. */
  about?: ReactNode;
  /** What's counted, such as pages. Not needed for money. */
  unit?: string;
  /** Points on the way, each with a value and a name. */
  milestones?: { at: number; name: string }[];
  /** When it should be done. */
  due?: string;
  /** Said when the target is reached. */
  doneText?: string;
  /** Counts money in this currency, such as EUR. */
  currency?: string;
  /** How numbers are written, such as de-DE. */
  locale?: string;
};

export function ProgressOverview({ title, value, target, about, unit = "", milestones = [], due, doneText = "You got there.", currency, locale = "en-US", ...look }: Props) {
  const id = useId(), number = new Intl.NumberFormat(locale), show = (n: number) => (currency ? money(n, currency, locale) : `${number.format(n)}${unit && ` ${unit}`}`);
  // Rounded down, so it never says 100% too early.
  const part = target > 0 ? Math.max(0, value / target) : 0, percent = Math.floor(part * 100), done = value >= target, next = milestones.find((m) => m.at > value), left = Math.max(0, target - value);
  return (
    <section {...block("progress-overview", look)} aria-labelledby={`${id}-title`} data-done={done || undefined}>
      <div className="bk-progress-overview-in">
        <header><h2 id={`${id}-title`}>{title}</h2>{about && <p>{about}</p>}</header>
        <p className="bk-progress-overview-now"><strong>{show(value)}</strong> <span>of {show(target)}</span></p>
        <Progress label={<span style={unseen}>{title}</span>} value={Math.min(value, target)} max={target} valueText={`${percent}%`} />
        {milestones.length > 0 && <ol className="bk-progress-overview-marks">{milestones.map((m) => { const met = value >= m.at; return <li key={m.at} data-met={met || undefined} data-next={m === next || undefined} style={{ left: `${Math.min(100, (m.at / target) * 100)}%` }}><i aria-hidden="true">{met && <Icon size={12} d="M4.5 10.6l3.6 3.7 7.4-8.4" />}</i><span>{m.name}</span><small>{show(m.at)}<span style={unseen}>{met ? ", reached" : ", not yet"}</span></small></li>; })}</ol>}
        <p className="bk-progress-overview-left">{done ? <strong>{doneText}{value > target && ` ${show(value - target)} over.`}</strong> : <>{show(left)} to go{next ? <>, and {show(next.at - value)} to “{next.name}”</> : ""}.{due && <> Due {due}.</>}</>}</p>
      </div>
    </section>
  );
}

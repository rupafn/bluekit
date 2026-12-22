import type { ReactNode } from "react";
import "./stat.css";

type Props = {
  label: ReactNode;
  value: ReactNode;
  /** Such as "12% more than last week". */
  change?: ReactNode;
  /** Whether the change is good or bad news. */
  tone?: "plain" | "good" | "bad";
  className?: string;
};

export function Stat({ label, value, change, tone = "plain", className = "" }: Props) {
  return (
    <dl className={`bk-stat ${className}`.trim()}>
      <dt data-label>{label}</dt>
      <dd className="bk-stat-value">{value}</dd>
      {change && <dd className="bk-stat-change" data-tone={tone}>{change}</dd>}
    </dl>
  );
}

import { useId, type ReactNode } from "react";
import { EmptyState } from "../../../components/display/empty-state/empty-state";
import { Skeleton } from "../../../components/display/skeleton/skeleton";
import { block, Icon, money, type BlockProps } from "../../block-kit";
import "./statistics-overview.css";

export type Metric = {
  id: string; name: string; value: number; /** The same thing in the period before. */ before?: number;
  /** Money is in the smallest unit, such as cents. */
  unit?: "number" | "money" | "percent" | "minutes";
  /** Which way is good news. Leave it out if neither is. */
  good?: "up" | "down";
  about?: string; /** Values over the period, oldest first, for a small chart. */ trend?: number[];
};
type Props = BlockProps & {
  /** The numbers. The first one gets the most room. */
  metrics: Metric[];
  /** The heading. */
  title?: string;
  /** What the numbers cover, such as This week. */
  period?: string;
  /** What they're compared with, such as last week. */
  compared?: string;
  /** Shows where the numbers will be while they load. */
  loading?: boolean;
  /** The heading when there are no numbers yet. */
  emptyTitle?: string;
  /** What has to happen before there are some. */
  emptyText?: ReactNode;
  /** The currency, such as EUR. */
  currency?: string;
  /** How numbers are written, such as de-DE. */
  locale?: string;
};

const W = 320, H = 72;
/** A line through the values, and a mark on the newest one. */
function Trend({ values }: { values: number[] }) {
  const low = Math.min(...values), span = Math.max(...values) - low || 1, at = values.map((v, i) => [(i / (values.length - 1)) * (W - 8) + 4, H - 6 - ((v - low) / span) * (H - 12)]), [x, y] = at[at.length - 1];
  return <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={`M${at.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /><circle cx={x} cy={y} r="3.6" fill="currentColor" /></svg>;
}

export function StatisticsOverview({ metrics, title = "Overview", period = "This week", compared = "last week", loading = false, emptyTitle = "No numbers yet", emptyText = "They appear here after your first full day.", currency = "USD", locale = "en-US", ...look }: Props) {
  const id = useId(), whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const show = ({ unit = "number" }: Metric, n: number) => (unit === "money" ? money(n, currency, locale) : unit === "percent" ? `${whole.format(n)}%` : unit === "minutes" ? (n >= 60 ? `${Math.floor(n / 60)} h ${Math.round(n % 60)} min` : `${whole.format(n)} min`) : whole.format(n));
  /** The change in words, with an arrow. Colour only repeats what they say. */
  const change = (m: Metric) => {
    if (m.before === undefined) return null;
    const up = m.value > m.before, same = m.value === m.before, by = m.unit === "percent" ? `${whole.format(Math.abs(m.value - m.before))} points` : m.before === 0 ? show(m, Math.abs(m.value)) : `${whole.format(Math.abs(Math.round(((m.value - m.before) / m.before) * 1000) / 10))}%`;
    return <p className="bk-statistics-overview-change" data-news={same || !m.good ? undefined : (m.good === "up") === up ? "good" : "bad"}>{same ? `Same as ${compared}` : <><Icon size={15} d={up ? "M10 16V4.5M5 9.2l5-4.9 5 4.9" : "M10 4v11.5M5 10.8l5 4.9 5-4.9"} />{by} {up ? "more" : "less"} than {compared}</>}</p>;
  };
  return (
    <section {...block("statistics-overview", look)} aria-labelledby={`${id}-title`} aria-busy={loading || undefined}>
      <div className="bk-statistics-overview-in">
        <header><h2 id={`${id}-title`}>{title}</h2><p>{period}</p></header>
        {loading ? <div className="bk-statistics-overview-wait"><Skeleton height={148} label="Loading the numbers" /><Skeleton height={148} label="Loading the numbers" /></div>
          : !metrics.length ? <EmptyState title={emptyTitle}>{emptyText}</EmptyState>
          : <dl>{metrics.map((m) => (
            <div key={m.id}>
              <dt>{m.name}</dt>
              <dd><strong>{show(m, m.value)}</strong>{change(m)}{m.about && <p>{m.about}</p>}</dd>
              {m.trend && m.trend.length > 1 && <dd className="bk-statistics-overview-trend"><Trend values={m.trend} /></dd>}
            </div>
          ))}</dl>}
      </div>
    </section>
  );
}

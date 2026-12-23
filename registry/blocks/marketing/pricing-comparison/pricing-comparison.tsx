"use client";

import { useId, useState, type ReactNode } from "react";
import { SegmentedControl } from "../../../components/actions/segmented-control/segmented-control";
import { block, Icon, money, unseen, type BlockProps } from "../../block-kit";
import "./pricing-comparison.css";

export type Billing = "monthly" | "yearly";
export type Plan = { id: string; name: string; about: string; monthly: number; yearly: number; action: string; href?: string };
export type Feature = { name: string; hint?: string; plans: (boolean | string)[] };
type Props = BlockProps & {
  /** Three plans, cheapest first. Prices are in the smallest unit, such as cents. */
  plans: Plan[];
  /** What each plan has, in the same order as the plans. Use true, false or a few words. */
  features: Feature[];
  /** Runs when someone picks a plan. Without it, each plan needs an href. */
  onChoose?: (plan: string, billing: Billing) => void;
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** The id of the plan that suits most people. Leave it out to treat them all the same. */
  recommended?: string;
  /** Why it's recommended, in a few words. */
  recommendedText?: string;
  /** What people save by paying yearly. */
  yearlyNote?: string;
  /** Small print, such as tax. */
  note?: ReactNode;
  /** The currency, such as EUR. */
  currency?: string;
  /** How numbers are written, such as de-DE. */
  locale?: string;
  /** Which prices are shown first. */
  defaultBilling?: "monthly" | "yearly";
};

const TICK = "M4.5 10.6l3.6 3.7 7.4-8.4";

export function PricingComparison({ plans, features, onChoose, title = "Plans and prices", about, recommended, recommendedText = "Suits most teams", yearlyNote, note, currency = "USD", locale = "en-US", defaultBilling = "monthly", ...look }: Props) {
  const id = useId(), [billing, setBilling] = useState<Billing>(defaultBilling);
  const has = (value: boolean | string) => (typeof value === "string" ? value : value ? <><Icon d={TICK} /><span style={unseen}>Included</span></> : <><span className="bk-pricing-comparison-no" aria-hidden="true" /><span style={unseen}>Not included</span></>);
  const price = (plan: Plan) => <p className="bk-pricing-comparison-price"><strong>{money(plan[billing], currency, locale)}</strong> <span>{billing === "monthly" ? "a month" : "a year"}</span></p>;
  const go = (plan: Plan) => {
    const look = { className: "bk-pricing-comparison-go", "data-main": plan.id === recommended || undefined, "aria-label": `${plan.action}, ${plan.name} plan` };
    return plan.href && !onChoose ? <a {...look} href={plan.href}>{plan.action}</a> : <button {...look} type="button" onClick={() => onChoose?.(plan.id, billing)}>{plan.action}</button>;
  };
  const top = (plan: Plan) => <><span className="bk-pricing-comparison-name">{plan.name}</span>{plan.id === recommended && <span className="bk-pricing-comparison-why">{recommendedText}</span>}</>;
  return (
    <section {...block("pricing-comparison", look)} aria-labelledby={`${id}-title`}>
      <div className="bk-pricing-comparison-in">
        <header>
          <div><h2 id={`${id}-title`}>{title}</h2>{about && <p>{about}</p>}</div>
          <div className="bk-pricing-comparison-billing">
            <SegmentedControl label="How often you pay" name={`${id}-billing`} value={billing} onChange={(value) => setBilling(value as Billing)} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />
            {yearlyNote && <p>{yearlyNote}</p>}
          </div>
        </header>
        {/* With room, one table: every plan in a column, so a row can be read across. */}
        <table>
          <caption style={unseen}>{title}. Prices are {billing}.</caption>
          <thead><tr><td />{plans.map((plan) => <th key={plan.id} scope="col" data-main={plan.id === recommended || undefined}>{top(plan)}<p>{plan.about}</p><div aria-live="polite">{price(plan)}</div>{go(plan)}</th>)}</tr></thead>
          <tbody>{features.map((feature) => <tr key={feature.name}><th scope="row">{feature.name}{feature.hint && <small>{feature.hint}</small>}</th>{plans.map((plan, i) => <td key={plan.id} data-main={plan.id === recommended || undefined}>{has(feature.plans[i])}</td>)}</tr>)}</tbody>
        </table>
        {/* On a phone, one plan after another, each with only what it has. */}
        <ul>{plans.map((plan) => (
          <li key={plan.id} data-main={plan.id === recommended || undefined}>
            <h3>{top(plan)}</h3><p>{plan.about}</p>{price(plan)}{go(plan)}
            <ul>{features.map((feature) => { const value = feature.plans[plans.indexOf(plan)]; return value && <li key={feature.name}><Icon d={TICK} /><span>{feature.name}{typeof value === "string" && <>: {value}</>}</span></li>; })}</ul>
          </li>
        ))}</ul>
        {note && <p className="bk-pricing-comparison-note">{note}</p>}
      </div>
    </section>
  );
}

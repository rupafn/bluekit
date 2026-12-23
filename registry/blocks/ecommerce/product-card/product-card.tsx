"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { block, Icon, money, unseen, type BlockProps } from "../../block-kit";
import "./product-card.css";

export type Variant = { id: string; name: string; color?: string; image?: string; alt?: string; soldOut?: boolean };
type Props = BlockProps & {
  /** The product's name. */
  name: string;
  /** The address of the picture. */
  image: string;
  /** What the picture shows. */
  alt: string;
  /** The price in the smallest unit, such as cents. */
  price: number;
  /** Runs when someone adds it. The button waits for it, and says if it fails. */
  onAdd: (variant?: string) => void | Promise<unknown>;
  /** The price before, if it's reduced. */
  was?: number;
  /** One line about it, such as its size or what it's made of. */
  detail?: string;
  /** Where its own page is. */
  href?: string;
  /** Colours, sizes or finishes. Each can have its own picture. */
  variants?: Variant[];
  /** What the variants are, such as Glaze or Size. */
  variantName?: string;
  /** Shows the favourite button, and whether it's on. */
  saved?: boolean;
  /** Runs when someone adds it to their favourites or takes it off. */
  onSave?: (saved: boolean) => void;
  /** Shows that there are none left. */
  soldOut?: boolean;
  /** The shape of the picture, such as 4 / 5. */
  ratio?: string;
  /** The currency, such as EUR. */
  currency?: string;
  /** How numbers are written, such as de-DE. */
  locale?: string;
};

const HEART = "M10 16.4S3.3 12.6 3.3 7.9A3.5 3.5 0 0 1 10 6.4a3.5 3.5 0 0 1 6.7 1.5c0 4.7-6.7 8.5-6.7 8.5Z";

export function ProductCard({ name, image, alt, price, onAdd, was, detail, href, variants = [], variantName = "Colour", saved, onSave, soldOut = false, ratio = "4 / 5", currency = "USD", locale = "en-US", ...look }: Props) {
  const id = useId(), [picked, setPicked] = useState(() => (variants.find((v) => !v.soldOut) ?? variants[0])?.id), [state, setState] = useState<"idle" | "adding" | "added" | "failed">("idle"), [own, setOwn] = useState(Boolean(saved));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined), now = variants.find((v) => v.id === picked), gone = soldOut || Boolean(now?.soldOut) || (variants.length > 0 && variants.every((v) => v.soldOut));
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setOwn(Boolean(saved)), [saved]);
  async function add() {
    if (state === "adding" || gone) return;
    clearTimeout(timer.current); setState("adding");
    try { await onAdd(picked); setState("added"); timer.current = setTimeout(() => setState("idle"), 2400); } catch { setState("failed"); }
  }
  return (
    <article {...block("product-card", look)} aria-labelledby={`${id}-name`} data-gone={gone || undefined}>
      <div className="bk-product-card-picture" style={{ aspectRatio: ratio }}>
        <img src={now?.image ?? image} alt={now?.image ? (now.alt ?? `${name}, ${now.name}`) : alt} loading="lazy" decoding="async" />
        {(onSave || saved !== undefined) && <button type="button" aria-pressed={own} aria-label={`Save ${name} for later`} onClick={() => { setOwn(!own); onSave?.(!own); }}><Icon size={20}><path d={HEART} fill={own ? "currentColor" : "none"} /></Icon></button>}
      </div>
      <div className="bk-product-card-words">
        <h3 id={`${id}-name`}>{href ? <a href={href}>{name}</a> : name}</h3>
        <p className="bk-product-card-price">{was !== undefined && was > price ? <><span style={unseen}>Now </span><ins>{money(price, currency, locale)}</ins> <span style={unseen}>, was </span><del>{money(was, currency, locale)}</del></> : money(price, currency, locale)}</p>
        {detail && <p className="bk-product-card-detail">{detail}</p>}
      </div>
      {variants.length > 0 && (
        <fieldset>
          <legend>{variantName}<span aria-hidden="true">{now?.name}{now?.soldOut && ", sold out"}</span></legend>
          <div>{variants.map((v) => (
            <label key={v.id} data-gone={v.soldOut || undefined} data-dot={v.color ? "" : undefined}>
              <input type="radio" name={`${id}-variant`} value={v.id} checked={v.id === picked} onChange={() => { setPicked(v.id); setState("idle"); }} />
              {v.color ? <><i style={{ backgroundColor: v.color }} aria-hidden="true" /><span style={unseen}>{v.name}{v.soldOut && ", sold out"}</span></> : <span>{v.name}{v.soldOut && <span style={unseen}>, sold out</span>}</span>}
            </label>
          ))}</div>
        </fieldset>
      )}
      <SolidButton disabled={gone} aria-disabled={state === "adding" || undefined} onClick={add}><span aria-live="polite">{gone ? "Sold out" : state === "adding" ? "Adding" : state === "added" ? "Added to cart" : state === "failed" ? "Not added. Try again" : "Add to cart"}</span></SolidButton>
    </article>
  );
}

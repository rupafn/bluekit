"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { SolidButton } from "../../../components/buttons/solid-button/solid-button";
import { EmptyState } from "../../../components/display/empty-state/empty-state";
import { NumberField } from "../../../components/forms/number-field/number-field";
import { block, money, type BlockProps } from "../../block-kit";
import "./cart-summary.css";

export type CartItem = { id: string; name: string; detail?: string; image?: string; /** For one, in the smallest unit, such as cents. */ price: number; quantity: number; /** The most someone can buy. */ max?: number };
export type Discount = { name: string; percent?: number; /** In the smallest unit. */ amount?: number };
export type Totals = { subtotal: number; discount: number; shipping: number; total: number };
type Props = BlockProps & {
  /** What's in the cart to begin with. */
  items: CartItem[];
  /** Goes on to payment. The block never takes money itself. */
  onCheckout: (items: CartItem[], totals: Totals) => void | Promise<unknown>;
  /** Runs when a quantity changes or something is removed. */
  onChange?: (items: CartItem[]) => void;
  /** The heading. */
  title?: string;
  /** What delivery costs, in the smallest unit. */
  shipping?: number;
  /** Delivery is free from this subtotal, after any discount. */
  freeShippingFrom?: number;
  /** Something taken off, with its name. */
  discount?: Discount;
  /** A line under the total, such as tax. */
  note?: ReactNode;
  /** The words on the button. */
  checkoutText?: string;
  /** Where people go when the cart is empty. */
  shopHref?: string;
  /** The currency, such as EUR. */
  currency?: string;
  /** How numbers are written, such as de-DE. */
  locale?: string;
};

/** Every sum is in whole cents, so nothing is ever a cent out. Work it out again on your server before you charge. */
export function cartTotals(items: CartItem[], { shipping = 0, freeShippingFrom, discount }: { shipping?: number; freeShippingFrom?: number; discount?: Discount } = {}): Totals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const off = Math.min(subtotal, discount ? (discount.amount ?? Math.round((subtotal * (discount.percent ?? 0)) / 100)) : 0);
  const send = !items.length || (freeShippingFrom !== undefined && subtotal - off >= freeShippingFrom) ? 0 : shipping;
  return { subtotal, discount: off, shipping: send, total: subtotal - off + send };
}

export function CartSummary({ items: first, onCheckout, onChange, title = "Your cart", shipping = 0, freeShippingFrom, discount, note, checkoutText = "Go to checkout", shopHref, currency = "USD", locale = "en-US", ...look }: Props) {
  const id = useId(), heading = useRef<HTMLHeadingElement>(null), [items, setItems] = useState(first), [removed, setRemoved] = useState<{ item: CartItem; at: number }>(), [state, setState] = useState<"idle" | "going" | "failed">("idle");
  // One price with cents means that all of them show cents.
  const uneven = [...items.map((item) => item.price), cartTotals(items, { discount }).discount, shipping].some((n) => n % 100 !== 0);
  const totals = cartTotals(items, { shipping, freeShippingFrom, discount }), count = items.reduce((sum, item) => sum + item.quantity, 0), cash = (n: number) => money(n, currency, locale, uneven), short = freeShippingFrom === undefined ? 0 : freeShippingFrom - (totals.subtotal - totals.discount);
  const change = (next: CartItem[]) => { setItems(next); setState("idle"); onChange?.(next); };
  function remove(item: CartItem) { setRemoved({ item, at: items.indexOf(item) }); change(items.filter((i) => i !== item)); heading.current?.focus(); }
  function undo() { if (!removed) return; change([...items.slice(0, removed.at), removed.item, ...items.slice(removed.at)]); setRemoved(undefined); heading.current?.focus(); }
  async function go() { if (state === "going") return; setState("going"); try { await onCheckout(items, totals); setState("idle"); } catch { setState("failed"); } }
  return (
    <section {...block("cart-summary", look)} aria-labelledby={`${id}-title`}>
      <div className="bk-cart-summary-in">
        <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>{title}{count > 0 && <span> {count} {count === 1 ? "thing" : "things"}</span>}</h2>
        <p className="bk-cart-summary-gone" role="status">{removed && <>{removed.item.name} is out of your cart. <button type="button" onClick={undo}>Put it back</button></>}</p>
        {!items.length ? <EmptyState title="There's nothing in your cart" action={shopHref ? <a href={shopHref}>See what we have</a> : undefined}>When you add something, it waits for you here.</EmptyState> : <>
          <ul>{items.map((item) => (
            <li key={item.id}>
              {item.image ? <img src={item.image} alt="" width={72} height={72} loading="lazy" decoding="async" /> : <span />}
              <div><h3>{item.name}</h3>{item.detail && <p>{item.detail}</p>}<button type="button" aria-label={`Remove ${item.name}`} onClick={() => remove(item)}>Remove</button></div>
              <NumberField label={`How many of ${item.name}`} min={1} max={item.max ?? 99} step={1} value={item.quantity} onChange={(e) => { const n = Math.floor(Number(e.target.value)); if (n >= 1) change(items.map((i) => (i === item ? { ...i, quantity: Math.min(n, item.max ?? 99) } : i))); }} />
              <p className="bk-cart-summary-price">{cash(item.price * item.quantity)}{item.quantity > 1 && <small>{cash(item.price)} each</small>}</p>
            </li>
          ))}</ul>
          <dl aria-live="polite">
            <div><dt>Subtotal</dt><dd>{cash(totals.subtotal)}</dd></div>
            {totals.discount > 0 && <div data-off=""><dt>{discount!.name}</dt><dd>−{cash(totals.discount)}</dd></div>}
            <div><dt>Delivery{short > 0 && totals.shipping > 0 && <small>Free if you add {cash(short)} more</small>}</dt><dd>{totals.shipping ? cash(totals.shipping) : "Free"}</dd></div>
            <div><dt>Total</dt><dd>{cash(totals.total)}</dd></div>
          </dl>
          {note && <p className="bk-cart-summary-note">{note}</p>}
          <SolidButton aria-disabled={state === "going" || undefined} onClick={go}>{state === "going" ? "Opening checkout" : checkoutText}</SolidButton>
          {state === "failed" && <p className="bk-cart-summary-bad" role="alert">Checkout didn&apos;t open. Your cart is safe, so try again in a moment.</p>}
        </>}
      </div>
    </section>
  );
}

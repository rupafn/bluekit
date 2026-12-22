"use client";

import { items } from "../registry/groups/swap";
import type { SwapId } from "../registry/kinds";
import { Studio } from "./studio";

const TONES: Record<string, "success" | "warning" | "error"> = { "outline-alert": "success", "banner-alert": "warning", "toast-alert": "error" };

export const HomeStudio = () => <Studio items={items} />;
/** Every style of one kind, ready to try. */
export function Styles({ kind }: { kind: SwapId }) {
  return <div className="shelf-items" data-kind={kind}>{items.filter((i) => i.kind === kind).map((item) => <div key={item.id}>{item.render(kind === "alert" ? { ...item.sample, tone: TONES[item.id] ?? "info" } : item.sample)}</div>)}</div>;
}

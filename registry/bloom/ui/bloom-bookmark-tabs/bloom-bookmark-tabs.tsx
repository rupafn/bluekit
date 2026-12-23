"use client";

import { useId, useRef, type ReactNode } from "react";
import { useStill, type MotionProps } from "../../../motion/motion-kit";
import { useOwn, type BloomStyle } from "../../bloom-kit";
import "./bloom-bookmark-tabs.css";

export type BookmarkTab = { id: string; title: ReactNode; content: ReactNode; /** The colour of this ribbon. */ color?: string };
type Props = Omit<MotionProps, "disabled" | "paused"> & {
  /** The tabs, in order. */
  tabs: BookmarkTab[];
  /** Says what the tabs are for. Read out, not shown. */
  label: string;
  /** The open tab, if you keep it yourself. */
  value?: string;
  /** The tab that's open at the start. The first one if you leave it out. */
  defaultValue?: string;
  /** Runs when another tab opens. */
  onChange?: (id: string) => void;
  /** Ribbons hang from the top of the page, or stick out at the side. */
  layout?: "horizontal" | "vertical";
  /** The colours of the ribbons. They take turns. */
  colors?: string[];
};

export function BloomBookmarkTabs({ tabs, label, value, defaultValue, onChange, layout = "horizontal", colors = ["#702D45", "#4B6656", "#4A6488", "#80562F"], className = "", style, reducedMotion }: Props) {
  const id = useId(), still = useStill({ reducedMotion }), [open, setOpen] = useOwn(value, defaultValue ?? tabs[0]?.id ?? "", onChange), list = useRef<HTMLDivElement>(null), down = layout === "vertical";
  function keys(e: React.KeyboardEvent) {
    const at = tabs.findIndex((t) => t.id === open), to = { [down ? "ArrowDown" : "ArrowRight"]: at + 1, [down ? "ArrowUp" : "ArrowLeft"]: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); const next = (to + tabs.length) % tabs.length; setOpen(tabs[next].id); (list.current?.children[next] as HTMLElement | undefined)?.focus();
  }
  return (
    <div className={`bk-bloom-bookmark-tabs ${className}`.trim()} style={style as BloomStyle} data-layout={layout} data-still={still || undefined}>
      <div ref={list} role="tablist" aria-label={label} aria-orientation={layout} onKeyDown={keys}>
        {tabs.map((tab, i) => (
          <button key={tab.id} type="button" role="tab" id={`${id}${tab.id}t`} aria-selected={tab.id === open} aria-controls={`${id}${tab.id}p`} tabIndex={tab.id === open ? 0 : -1} style={{ "--ribbon": tab.color ?? colors[i % colors.length] } as BloomStyle} onClick={() => setOpen(tab.id)}><span>{tab.title}</span></button>
        ))}
      </div>
      {tabs.map((tab) => <div key={tab.id} role="tabpanel" id={`${id}${tab.id}p`} aria-labelledby={`${id}${tab.id}t`} tabIndex={0} hidden={tab.id !== open}>{tab.content}</div>)}
    </div>
  );
}

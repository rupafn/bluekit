"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./tabs.css";

type Props = {
  /** Says what the tabs are for. Read out, not shown. */
  label: string;
  tabs: { id: string; label: ReactNode; content: ReactNode; disabled?: boolean }[];
  defaultTab?: string;
  onChange?: (id: string) => void;
  className?: string;
};

export function Tabs({ label, tabs, defaultTab, onChange, className = "" }: Props) {
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultTab ?? tabs.find((tab) => !tab.disabled)?.id);
  const show = (id: string) => { setOpen(id); onChange?.(id); };
  function keys(event: KeyboardEvent) {
    const usable = tabs.filter((tab) => !tab.disabled), at = usable.findIndex((tab) => tab.id === open);
    const moves: Record<string, number> = { ArrowRight: (at + 1) % usable.length, ArrowLeft: (at - 1 + usable.length) % usable.length, Home: 0, End: usable.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = usable[moves[event.key]];
    show(next.id);
    list.current?.querySelector<HTMLElement>(`#${CSS.escape(`${base}-${next.id}`)}`)?.focus();
  }
  return (
    <div className={`bk-tabs ${className}`.trim()}>
      <div className="bk-tabs-list" role="tablist" aria-label={label} ref={list} onKeyDown={keys}>
        {tabs.map((tab) => (
          <button key={tab.id} type="button" role="tab" id={`${base}-${tab.id}`} aria-selected={tab.id === open} aria-controls={`${base}-${tab.id}-panel`} tabIndex={tab.id === open ? 0 : -1} disabled={tab.disabled} onClick={() => show(tab.id)}>{tab.label}</button>
        ))}
      </div>
      {tabs.map((tab) => <div key={tab.id} className="bk-tabs-panel" role="tabpanel" id={`${base}-${tab.id}-panel`} aria-labelledby={`${base}-${tab.id}`} tabIndex={0} hidden={tab.id !== open}>{tab.content}</div>)}
    </div>
  );
}

"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import "./combobox.css";

type Props = {
  label: ReactNode;
  options: string[];
  /** Runs when someone chooses an option. */
  onChoose?: (option: string) => void;
  defaultValue?: string;
  placeholder?: string;
  name?: string;
  emptyText?: string;
  className?: string;
};

export function Combobox({ label, options, onChoose, defaultValue = "", placeholder, name, emptyText = "Nothing matches", className = "" }: Props) {
  const id = useId();
  const [text, setText] = useState(defaultValue);
  const [chosen, setChosen] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const typed = text !== chosen;
  const shown = typed ? options.filter((option) => option.toLowerCase().includes(text.trim().toLowerCase())) : options;

  function choose(option: string) {
    setText(option);
    setChosen(option);
    setOpen(false);
    onChoose?.(option);
  }
  function show() {
    setAt(Math.max(0, shown.indexOf(chosen)));
    setOpen(true);
  }
  function keys(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      if (shown.length) setAt((at + (event.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length);
    } else if (event.key === "Enter" && open && shown[at]) {
      event.preventDefault();
      choose(shown[at]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className={`bk-combobox-field ${className}`.trim()}>
      <label className="bk-combobox-label" htmlFor={id} data-label>{label}</label>
      <div className="bk-combobox-box" onBlur={() => { setOpen(false); setText(chosen); }}>
        <input
          className="bk-combobox" id={id} name={name} type="text" autoComplete="off" placeholder={placeholder}
          role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-list`}
          aria-activedescendant={open && shown[at] ? `${id}-${at}` : undefined}
          value={text} onChange={(e) => { setText(e.target.value); setAt(0); setOpen(true); }} onClick={() => !open && show()} onKeyDown={keys}
        />
        <ul className="bk-combobox-list" id={`${id}-list`} role="listbox" aria-label={typeof label === "string" ? label : "Options"} hidden={!open}>
          {shown.map((option, i) => (
            <li key={option} id={`${id}-${i}`} role="option" aria-selected={option === chosen} data-at={i === at || undefined}
              ref={i === at && open ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined}
              onPointerDown={(e) => { e.preventDefault(); choose(option); }} onPointerMove={() => i !== at && setAt(i)}>
              {option}
            </li>
          ))}
          {!shown.length && <li className="bk-combobox-empty" role="option" aria-disabled="true" aria-selected="false">{emptyText}</li>}
        </ul>
      </div>
    </div>
  );
}

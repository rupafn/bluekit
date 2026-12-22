"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import "./command-menu.css";

type Props = {
  open: boolean;
  onClose: () => void;
  items: { label: string; onChoose: () => void; group?: string; /** Extra words people might type. */ words?: string; hint?: string }[];
  placeholder?: string;
  emptyText?: string;
  className?: string;
};

export function CommandMenu({ open, onClose, items, placeholder = "Search", emptyText = "Nothing matches", className = "" }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) { setText(""); setAt(0); node.showModal(); }
    if (!open && node.open) node.close();
  }, [open]);

  const typed = text.trim().toLowerCase();
  const found = items.filter((item) => `${item.label} ${item.words ?? ""}`.toLowerCase().includes(typed));
  const groups = [...new Set(found.map((item) => item.group ?? ""))];
  const shown = groups.flatMap((group) => found.filter((item) => (item.group ?? "") === group));
  const choose = (item: (typeof items)[number]) => { dialog.current?.close(); item.onChoose(); };

  function keys(event: KeyboardEvent) {
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && shown.length) {
      event.preventDefault();
      setAt((at + (event.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length);
    } else if (event.key === "Enter" && shown[at]) {
      event.preventDefault();
      choose(shown[at]);
    }
  }
  return (
    <dialog ref={dialog} className={`bk-command-menu ${className}`.trim()} aria-label={placeholder} onClose={onClose} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="bk-command-menu-box">
        <input
          type="text" autoComplete="off" autoFocus placeholder={placeholder} aria-label={placeholder}
          role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls={id} aria-activedescendant={shown[at] ? `${id}-${at}` : undefined}
          value={text} onChange={(e) => { setText(e.target.value); setAt(0); }} onKeyDown={keys}
        />
        <div className="bk-command-menu-list" id={id} role="listbox" aria-label="Results">
          {groups.map((group) => (
            <div key={group} role="group" aria-label={group || "Results"}>
              {group && <p aria-hidden="true">{group}</p>}
              {shown.map((item, i) => (item.group ?? "") === group && (
                <div key={i} id={`${id}-${i}`} role="option" aria-selected={i === at} ref={i === at ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined} onPointerMove={() => i !== at && setAt(i)} onClick={() => choose(item)}>
                  {item.label}{item.hint && <kbd>{item.hint}</kbd>}
                </div>
              ))}
            </div>
          ))}
        </div>
        {!shown.length && <p className="bk-command-menu-empty" role="status">{emptyText}</p>}
      </div>
    </dialog>
  );
}

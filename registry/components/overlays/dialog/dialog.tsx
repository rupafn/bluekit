"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import "./dialog.css";

type Props = {
  open: boolean;
  /** Runs when it closes in any way: a button, Escape or a click outside. */
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  /** Buttons for the bottom. */
  footer?: ReactNode;
  closeLabel?: string;
  className?: string;
};

export function Dialog({ open, onClose, title, children, footer, closeLabel = "Close", className = "" }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (open && !node?.open) node?.showModal();
    if (!open && node?.open) node.close();
  }, [open]);
  return (
    <dialog ref={dialog} className={`bk-dialog ${className}`.trim()} aria-labelledby={id} onClose={onClose} onPointerDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="bk-dialog-box">
        <h2 id={id} data-label>{title}</h2>
        <button type="button" className="bk-dialog-close" aria-label={closeLabel} onClick={() => dialog.current?.close()}>×</button>
        {children && <div className="bk-dialog-body">{children}</div>}
        {footer && <div className="bk-dialog-foot">{footer}</div>}
      </div>
    </dialog>
  );
}

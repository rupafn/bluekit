"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import "./drawer.css";

type Props = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  side?: "left" | "right" | "bottom";
  closeLabel?: string;
  className?: string;
};

export function Drawer({ open, onClose, title, children, footer, side = "right", closeLabel = "Close", className = "" }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (open && !node?.open) node?.showModal();
    if (!open && node?.open) node.close();
  }, [open]);
  return (
    <dialog ref={dialog} className={`bk-drawer ${className}`.trim()} data-side={side} aria-labelledby={id} onClose={onClose} onPointerDown={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="bk-drawer-box">
        <div className="bk-drawer-top"><h2 id={id} data-label>{title}</h2><button type="button" aria-label={closeLabel} onClick={() => dialog.current?.close()}>×</button></div>
        <div className="bk-drawer-body">{children}</div>
        {footer && <div className="bk-drawer-foot">{footer}</div>}
      </div>
    </dialog>
  );
}

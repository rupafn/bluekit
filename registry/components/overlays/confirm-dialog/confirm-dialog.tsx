"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./confirm-dialog.css";

type Props = {
  open: boolean;
  onClose: () => void;
  /** It closes by itself when this finishes. If it fails, it stays open and says so. */
  onConfirm: () => void | Promise<unknown>;
  title: ReactNode;
  /** Says what will happen. */
  children?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  failedText?: string;
  danger?: boolean;
  className?: string;
};

export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmText = "Yes", cancelText = "Cancel", failedText = "That didn't work. Try again.", danger, className = "" }: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"ready" | "working" | "failed">("ready");
  useEffect(() => {
    const node = dialog.current;
    if (open && !node?.open) { setState("ready"); node?.showModal(); }
    if (!open && node?.open) node.close();
  }, [open]);
  async function confirm() {
    if (state === "working") return;
    setState("working");
    try { await onConfirm(); dialog.current?.close(); } catch { setState("failed"); }
  }
  return (
    <dialog ref={dialog} className={`bk-confirm-dialog ${className}`.trim()} role="alertdialog" aria-labelledby={id} aria-describedby={`${id}-text`} onClose={onClose} onCancel={(e) => state === "working" && e.preventDefault()}>
      <h2 id={id} data-label>{title}</h2>
      <div id={`${id}-text`}>{children}</div>
      {state === "failed" && <p role="alert">{failedText}</p>}
      <footer>
        <button type="button" autoFocus disabled={state === "working"} onClick={() => dialog.current?.close()}>{cancelText}</button>
        <button type="button" data-main="" data-danger={danger || undefined} aria-disabled={state === "working"} onClick={confirm}>{confirmText}</button>
      </footer>
    </dialog>
  );
}

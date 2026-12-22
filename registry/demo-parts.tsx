"use client";
// The parts of the examples that need to remember something.
import { useState, type ReactNode } from "react";
import { OutlineButton } from "./components/buttons/outline-button/outline-button";
import { Pagination } from "./components/navigation/pagination/pagination";

export function Opens({ button, children }: { button: string; children: (open: boolean, close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><OutlineButton onClick={() => setOpen(true)}>{button}</OutlineButton>{children(open, () => setOpen(false))}</>;
}
export function Pages() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} pages={12} onPage={setPage} />;
}

"use client";

import { useId, useState, type ReactNode } from "react";
import "./navbar.css";

type Props = {
  brand: ReactNode;
  brandHref?: string;
  links: { label: string; href: string; current?: boolean }[];
  /** A button for the right side. */
  action?: ReactNode;
  className?: string;
};

export function Navbar({ brand, brandHref = "/", links, action, className = "" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <header className={`bk-navbar ${className}`.trim()} data-open={open || undefined} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="bk-navbar-row">
        <a className="bk-navbar-brand" href={brandHref} data-label>{brand}</a>
        <button type="button" className="bk-navbar-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav id={id} aria-label="Main">
          <ul>{links.map((link) => <li key={link.href}><a href={link.href} aria-current={link.current ? "page" : undefined} onClick={() => setOpen(false)}>{link.label}</a></li>)}</ul>
          {action}
        </nav>
      </div>
    </header>
  );
}

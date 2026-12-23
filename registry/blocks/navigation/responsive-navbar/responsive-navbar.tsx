"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { block, Icon, type BlockProps } from "../../block-kit";
import "./responsive-navbar.css";

export type NavItem = { label: string; href: string; /** Marks the page people are on. */ current?: boolean; /** Pages under this one. They open in a small panel. */ pages?: { label: string; href: string; about?: string; current?: boolean }[] };
type Props = BlockProps & {
  /** Your name, or your logo. */
  brand: ReactNode;
  /** The main pages. Five or fewer is easiest to scan. */
  links: NavItem[];
  /** Where the name goes. */
  brandHref?: string;
  /** The one button. */
  action?: { text: string; href: string };
  /** A quieter link beside it. */
  signIn?: { text: string; href: string };
  /** Keeps it at the top while the page scrolls. */
  sticky?: boolean;
  /** What screen readers call it. */
  label?: string;
};

export function ResponsiveNavbar({ brand, links, brandHref = "/", action, signIn, sticky = false, label = "Main", ...look }: Props) {
  const id = useId(), root = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null), [menu, setMenu] = useState(false), [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null && !menu) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) { setOpen(null); setMenu(false); } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, menu]);
  /** Escape closes the innermost thing that's open, and puts focus back on what opened it. */
  function keys(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    if (open !== null) { root.current?.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(`${id}-${open}`)}"]`)?.focus(); setOpen(null); } else if (menu) { setMenu(false); toggle.current?.focus(); }
  }
  const leave = () => { setOpen(null); setMenu(false); };
  return (
    <header ref={root} {...block("responsive-navbar", look)} data-sticky={sticky || undefined} data-menu={menu || undefined} onKeyDown={keys} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) leave(); }}>
      <div className="bk-responsive-navbar-in">
        <a className="bk-responsive-navbar-brand" href={brandHref}>{brand}</a>
        <button ref={toggle} type="button" className="bk-responsive-navbar-toggle" aria-expanded={menu} aria-controls={`${id}-menu`} onClick={() => { setMenu(!menu); setOpen(null); }}>{menu ? "Close" : "Menu"}</button>
        <div id={`${id}-menu`} className="bk-responsive-navbar-menu">
          <nav aria-label={label}><ul>{links.map((link, i) => (
            <li key={link.label}>
              {link.pages?.length ? <>
                <button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} data-current={link.current || link.pages.some((p) => p.current) || undefined} onClick={() => setOpen(open === i ? null : i)}>{link.label}<Icon size={14} d="M5 7.5l5 5 5-5" /></button>
                <ul id={`${id}-${i}`} hidden={open !== i}>{link.pages.map((page) => <li key={page.href}><a href={page.href} aria-current={page.current ? "page" : undefined} onClick={leave}>{page.label}{page.about && <small>{page.about}</small>}</a></li>)}</ul>
              </> : <a href={link.href} aria-current={link.current ? "page" : undefined} onClick={leave}>{link.label}</a>}
            </li>
          ))}</ul></nav>
          {(signIn || action) && <div className="bk-responsive-navbar-end">{signIn && <a href={signIn.href}>{signIn.text}</a>}{action && <a className="bk-responsive-navbar-go" href={action.href}>{action.text}</a>}</div>}
        </div>
      </div>
    </header>
  );
}

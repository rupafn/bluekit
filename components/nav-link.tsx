"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { QuietLink } from "./link";

/** A link in the main menu. It's marked on its own page and on every page below it. */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const here = usePathname();
  return <QuietLink href={href} aria-current={here === href ? "page" : here?.startsWith(`${href}/`) ? "true" : undefined}>{children}</QuietLink>;
}

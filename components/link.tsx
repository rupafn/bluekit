"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { savesData } from "./device";

/** A link that gets the next page ready only when you point at it or focus it. Next.js does that for every link on screen,
 *  which is a lot of pages nobody opens when there's a list of fifty. Use next/link itself for the few pages most people go to next. */
export function QuietLink({ onPointerEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [likely, setLikely] = useState(false);
  const soon = () => { if (!savesData()) setLikely(true); };
  return <Link {...props} prefetch={likely ? null : false} onPointerEnter={(e) => { soon(); onPointerEnter?.(e); }} onFocus={(e) => { soon(); onFocus?.(e); }} />;
}

"use client";

import { useState } from "react";
import "./avatar.css";

type Props = {
  /** The person's name. Used for the initials and read out. */
  name: string;
  src?: string;
  /** Width and height in pixels. */
  size?: number;
  className?: string;
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => [...word][0] ?? "").join("").toUpperCase();
};

export function Avatar({ name, src, size = 40, className = "" }: Props) {
  const [broken, setBroken] = useState<string>();
  return (
    <span className={`bk-avatar ${className}`.trim()} role="img" aria-label={name} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {src && broken !== src ? <img src={src} alt="" onError={() => setBroken(src)} /> : initials(name)}
    </span>
  );
}

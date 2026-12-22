"use client";

import { useState } from "react";
import "./code-block.css";

type Props = {
  code: string;
  /** A file name or language for the top. */
  title?: string;
  copyText?: string;
  copiedText?: string;
  className?: string;
};

export function CodeBlock({ code, title = "Code", copyText = "Copy", copiedText = "Copied", className = "" }: Props) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // The browser said no. People can still select the text.
    }
  }
  return (
    <figure className={`bk-code-block ${className}`.trim()}>
      <figcaption><span data-label>{title}</span><button type="button" onClick={copy}><span aria-live="polite">{copied ? copiedText : copyText}</span></button></figcaption>
      <pre tabIndex={0}><code>{code}</code></pre>
    </figure>
  );
}

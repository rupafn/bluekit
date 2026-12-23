"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { CopyAction } from "../../../components/action_buttons/copy-action/copy-action";
import { OutlineButton } from "../../../components/buttons/outline-button/outline-button";
import { CodeBlock } from "../../../components/display/code-block/code-block";
import { block, Icon, unseen, type BlockProps } from "../../block-kit";
import "./chat-messages.css";

export type ChatMessage = {
  id: string; from: "person" | "assistant"; text: string; /** An ISO date, such as 2026-12-23T09:41:00. */ time?: string;
  /** "writing" while words are still arriving. "failed" if it stopped. */
  status?: "writing" | "failed"; /** What went wrong, in plain words. */ error?: string; /** What the person thought of it. */ rating?: "good" | "bad";
};
type Props = BlockProps & {
  /** The conversation, oldest first. Add words to the last one while they arrive. */
  messages: ChatMessage[];
  /** What the assistant is called. */
  assistant?: string;
  /** Asks again after a failure. Leave it out to hide the button. */
  onRetry?: (id: string) => void;
  /** Runs when someone rates an answer, or takes it back. Leave it out to hide the buttons. */
  onRate?: (id: string, rating: "good" | "bad" | null) => void;
  /** Shown before the first message. */
  empty?: ReactNode;
  /** The most room it takes, in pixels. After that it scrolls. */
  height?: number;
  /** How times are written, such as de-DE. */
  locale?: string;
};

const SAFE = /^(https?:\/\/|mailto:|\/(?!\/)|#)/i;
/** Bold, italic, code and links. It builds elements and never HTML, so nothing a model writes can run. */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/g).map((part, i) => {
    if (/^`.+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    if (/^\*[^*].*\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (link) return SAFE.test(link[2]) ? <a key={i} href={link[2]} rel="noopener noreferrer nofollow">{link[1]}</a> : <Fragment key={i}>{link[1]}</Fragment>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}
/** Paragraphs, headings, lists, quotes and blocks of code. A block that hasn't been closed yet still shows, so it works while words arrive. */
function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [], lines = text.replace(/\r\n?/g, "\n").split("\n");
  for (let i = 0; i < lines.length;) {
    const line = lines[i], fence = /^\s*```\s*([\w+#.-]*)/.exec(line), list = /^\s*(?:[-*]|(\d+)[.)])\s+/.exec(line);
    if (fence) { const body: string[] = []; i++; while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]); i++; out.push(<CodeBlock key={out.length} code={body.join("\n")} title={fence[1] || "Code"} />); continue; }
    if (list) { const items: string[] = [], kind = list[1] ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/, List = list[1] ? "ol" : "ul"; while (i < lines.length && kind.test(lines[i])) items.push(lines[i++].replace(kind, "")); out.push(<List key={out.length} {...(list[1] && { start: Number(list[1]) })}>{items.map((item, k) => <li key={k}>{inline(item)}</li>)}</List>); continue; }
    if (/^#{1,6}\s/.test(line)) { out.push(<p key={out.length} className="bk-chat-messages-heading">{inline(line.replace(/^#+\s+/, ""))}</p>); i++; continue; }
    if (/^>\s?/.test(line)) { const body: string[] = []; while (i < lines.length && /^>\s?/.test(lines[i])) body.push(lines[i++].replace(/^>\s?/, "")); out.push(<blockquote key={out.length}>{inline(body.join(" "))}</blockquote>); continue; }
    if (!line.trim()) { i++; continue; }
    const body: string[] = []; while (i < lines.length && lines[i].trim() && !/^(\s*```|\s*[-*]\s|\s*\d+[.)]\s|#{1,6}\s|>)/.test(lines[i])) body.push(lines[i++]);
    if (!body.length) body.push(lines[i++]);
    out.push(<p key={out.length}>{inline(body.join("\n"))}</p>);
  }
  return <>{out}</>;
}
const UP = "M6.5 9v7.5M6.5 9l3-6c1.3.2 1.8 1.2 1.6 2.3L10.7 8h4.2c1.1 0 1.8.9 1.6 2l-1 5c-.2.9-.9 1.5-1.8 1.5H6.5M3.5 9h3v7.5h-3z";

export function ChatMessages({ messages, assistant = "Assistant", onRetry, onRate, empty = "Ask something to begin.", height, locale = "en-GB", ...look }: Props) {
  const box = useRef<HTMLDivElement>(null), stay = useRef(true), [own, setOwn] = useState<Record<string, "good" | "bad" | null>>({}), last = messages.at(-1);
  // It follows new words, unless someone has scrolled up to read.
  useEffect(() => { const node = box.current; if (node && stay.current) node.scrollTop = node.scrollHeight; }, [messages]);
  const clock = (time: string) => new Date(time).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const rate = (m: ChatMessage, to: "good" | "bad") => { const next = (own[m.id] === undefined ? m.rating : own[m.id]) === to ? null : to; setOwn({ ...own, [m.id]: next }); onRate?.(m.id, next); };
  return (
    <section {...block("chat-messages", look)} aria-label="Conversation">
      <div ref={box} className="bk-chat-messages-in" style={{ maxHeight: height }} tabIndex={height ? 0 : undefined} role={height ? "region" : undefined} aria-label={height ? "Messages" : undefined} onScroll={(e) => { const n = e.currentTarget; stay.current = n.scrollHeight - n.scrollTop - n.clientHeight < 60; }}>
        {!messages.length && <p className="bk-chat-messages-empty">{empty}</p>}
        <ol>{messages.map((m) => {
          const rated = own[m.id] === undefined ? m.rating : own[m.id];
          return (
            <li key={m.id} data-from={m.from} aria-busy={m.status === "writing" || undefined}>
              <p className="bk-chat-messages-who"><span>{m.from === "person" ? "You" : assistant}</span>{m.time && <time dateTime={m.time} suppressHydrationWarning>{clock(m.time)}</time>}</p>
              <div className="bk-chat-messages-text">{m.from === "person" ? <p>{m.text}</p> : <Rich text={m.text} />}{m.status === "writing" && <span className="bk-chat-messages-writing">{!m.text && "Thinking"}<i aria-hidden="true" /></span>}</div>
              {m.status === "failed" && <div className="bk-chat-messages-failed" role="alert"><p>{m.error ?? "The answer stopped before it was finished."}</p>{onRetry && <OutlineButton onClick={() => onRetry(m.id)}>Try again</OutlineButton>}</div>}
              {m.from === "assistant" && !m.status && <div className="bk-chat-messages-do">
                <CopyAction text={m.text}>Copy</CopyAction>
                {onRate && (["good", "bad"] as const).map((r) => <button key={r} type="button" aria-pressed={rated === r} aria-label={r === "good" ? "This helped" : "This didn't help"} onClick={() => rate(m, r)}><Icon><path d={UP} transform={r === "bad" ? "rotate(180 10 10)" : undefined} fill={rated === r ? "currentColor" : "none"} /></Icon></button>)}
              </div>}
            </li>
          );
        })}</ol>
      </div>
      {/* Only a finished answer is read out. Reading every word as it arrives would never stop. */}
      <p role="status" style={unseen}>{last?.from === "assistant" ? (last.status === "writing" ? `${assistant} is writing.` : last.status ? "" : `${assistant} answered.`) : ""}</p>
    </section>
  );
}

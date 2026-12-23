"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { block, Icon, unseen, type BlockProps } from "../../block-kit";
import "./ai-prompt-input.css";

export type Prompt = { text: string; files: File[]; model?: string };
type Props = BlockProps & {
  /** Runs when someone sends. Call your own AI service here. */
  onSend: (prompt: Prompt) => void;
  /** Set it while an answer is being written. The send button turns into Stop. */
  busy?: boolean;
  /** Runs when someone presses Stop, or Escape while an answer is being written. */
  onStop?: () => void;
  /** The name of the box, for screen readers. */
  label?: string;
  /** Shown while the box is empty. */
  placeholder?: string;
  /** The models people can choose from. Leave it out to hide the list. */
  models?: { id: string; name: string }[];
  /** The model chosen first. */
  defaultModel?: string;
  /** Runs when someone chooses another model. */
  onModelChange?: (model: string) => void;
  /** Lets people add files. */
  attachments?: boolean;
  /** Which files can be added, as in an HTML file input. */
  accept?: string;
  /** The most files in one message. */
  maxFiles?: number;
  /** The most characters. People see a count when they get close. */
  maxLength?: number;
  /** Turns the whole box off, for example when someone has reached a limit. */
  disabled?: boolean;
  /** A line under the box, such as a reminder to check answers. */
  note?: ReactNode;
  /** Words in the box to begin with. */
  defaultValue?: string;
};

const CLIP = "M15.8 9.3l-6 6a3.7 3.7 0 0 1-5.3-5.2l6.3-6.3a2.5 2.5 0 0 1 3.5 3.5l-6.2 6.2a1.2 1.2 0 0 1-1.7-1.7l5.6-5.6", UP = "M10 16V4.5M5 9.2l5-4.9 5 4.9", CROSS = "M5.5 5.5l9 9M14.5 5.5l-9 9";
const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function AiPromptInput({ onSend, busy = false, onStop, label = "Your message", placeholder = "Ask about your data", models, defaultModel, onModelChange, attachments = true, accept, maxFiles = 5, maxLength = 4000, disabled = false, note, defaultValue = "", ...look }: Props) {
  const id = useId(), box = useRef<HTMLTextAreaElement>(null), picker = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(defaultValue), [files, setFiles] = useState<File[]>([]), [model, setModel] = useState(defaultModel ?? models?.[0]?.id), [said, setSaid] = useState("");
  const left = maxLength - text.length, ready = text.trim().length > 0 && left >= 0 && !busy && !disabled;
  // The box is as tall as its words, until the CSS stops it.
  useEffect(() => { const node = box.current; if (!node) return; node.style.height = "auto"; node.style.height = `${node.scrollHeight}px`; }, [text]);
  function send(event?: FormEvent) {
    event?.preventDefault();
    if (!ready) return;
    onSend({ text: text.trim(), files, model });
    setText(""); setFiles([]); setSaid("");
    box.current?.focus();
  }
  function keys(event: KeyboardEvent) {
    // While someone is composing Japanese, Chinese or Korean, Enter chooses a word. Safari only says so with key code 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(); }
    if (event.key === "Escape" && busy && onStop) { event.preventDefault(); onStop(); }
  }
  function add(list: FileList | null) {
    const all = [...files, ...(list ?? [])];
    setFiles(all.slice(0, maxFiles));
    setSaid(all.length > maxFiles ? `You can add ${maxFiles} files at most, so ${all.length - maxFiles} ${all.length - maxFiles === 1 ? "was" : "were"} left out.` : "");
  }
  return (
    <section {...block("ai-prompt-input", look)}>
      <form onSubmit={send} data-off={disabled || undefined} onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); box.current?.focus(); } }}>
        {files.length > 0 && <ul aria-label="Files to send">{files.map((file, i) => <li key={`${file.name}-${i}`}><span>{file.name}</span><small>{size(file.size)}</small><button type="button" aria-label={`Remove ${file.name}`} onClick={() => { setFiles(files.filter((_, k) => k !== i)); setSaid(""); box.current?.focus(); }}><Icon d={CROSS} size={14} /></button></li>)}</ul>}
        <label htmlFor={id} style={unseen}>{label}</label>
        <textarea ref={box} id={id} rows={1} value={text} placeholder={placeholder} disabled={disabled} aria-describedby={`${id}-help`} aria-invalid={left < 0 || undefined} onChange={(e) => setText(e.target.value)} onKeyDown={keys} />
        <div className="bk-ai-prompt-input-row">
          {attachments && <><button type="button" className="bk-ai-prompt-input-tool" aria-label="Add files" disabled={disabled || files.length >= maxFiles} onClick={() => picker.current?.click()}><Icon d={CLIP} /></button><input ref={picker} type="file" multiple accept={accept} hidden onChange={(e) => { add(e.target.files); e.target.value = ""; box.current?.focus(); }} /></>}
          {models && models.length > 0 && <span className="bk-ai-prompt-input-model"><select aria-label="Model" value={model} disabled={disabled} onChange={(e) => { setModel(e.target.value); onModelChange?.(e.target.value); }}>{models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></span>}
          {left < maxLength * 0.1 && <span className="bk-ai-prompt-input-left" data-over={left < 0 || undefined}>{left < 0 ? `${-left} too many` : `${left} left`}</span>}
          {busy && onStop
            ? <button type="button" className="bk-ai-prompt-input-send" aria-label="Stop the answer" onClick={onStop}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="currentColor" /></svg></button>
            : <button type="submit" className="bk-ai-prompt-input-send" aria-label={busy ? "Waiting for the answer" : "Send"} disabled={!ready}><Icon d={UP} /></button>}
        </div>
      </form>
      <p id={`${id}-help`} className="bk-ai-prompt-input-help"><span role="status">{said || (busy ? "Writing an answer." : "")}</span> {!said && !busy && <>{note} <span style={unseen}>Enter sends. Shift and Enter starts a new line.</span></>}</p>
    </section>
  );
}

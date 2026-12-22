"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import "./file-drop.css";

type Props = {
  label: ReactNode;
  hint?: ReactNode;
  /** Such as image/* or .pdf */
  accept?: string;
  multiple?: boolean;
  name?: string;
  onFiles?: (files: File[]) => void;
  className?: string;
};

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

export function FileDrop({ label, hint, accept, multiple = false, name, onFiles, className = "" }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  /** Keeps the real field in step, so a normal form sends the right files. */
  function set(next: File[]) {
    const data = new DataTransfer();
    next.forEach((file) => data.items.add(file));
    if (input.current) input.current.files = data.files;
    setFiles(next);
    onFiles?.(next);
  }
  const add = (list: FileList | null) => list?.length && set(multiple ? [...files, ...list] : [list[0]]);
  return (
    <div className={`bk-file-drop-field ${className}`.trim()}>
      <label
        className="bk-file-drop" htmlFor={id} data-over={over || undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
      >
        <input ref={input} id={id} name={name} type="file" accept={accept} multiple={multiple} onChange={(e) => add(e.target.files)} />
        <strong data-label>{label}</strong>
        <span>{hint ?? "Drop it here, or click to choose."}</span>
      </label>
      {files.length > 0 && (
        <ul className="bk-file-drop-list">
          {files.map((file, i) => (
            <li key={`${file.name}-${i}`}><span>{file.name}</span><small>{size(file.size)}</small><button type="button" aria-label={`Remove ${file.name}`} onClick={() => set(files.filter((_, j) => j !== i))}>Remove</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

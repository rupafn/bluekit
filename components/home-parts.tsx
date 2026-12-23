"use client";

import { items } from "../registry/groups/swap";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { QuietLink as Link } from "./link";
import { Studio, type Edit } from "./studio";

const lines = (styles: Record<string, string>, in_ = "  ") => Object.entries(styles).map(([name, value]) => `${in_}${name}: ${value};`);
const component = (id: string) => id.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase());

/** A short version of what get_changes sends. The full one also has the component's files. */
const write = (edits: Edit[]) => edits.map(({ what, text, swap, styles, parts, words }, i) => [
  `Change ${i + 1}`,
  `Find the ${what} "${text}" in the source.`,
  ...(swap ? [`Replace it with the BlueKit component ${component(swap)}.`] : []),
  ...(Object.keys(styles).length ? [swap ? "Use these styles:" : "Keep it and change these styles:", ...lines(styles)] : []),
  ...Object.entries(parts).flatMap(([part, own]) => [`${part}:`, ...lines(own)]),
  ...(words !== null ? [`Change its text to "${words}".`] : []),
  "Change nothing else.",
].join("\n")).join("\n\n");

/** The editor, with a small app to change and the text an agent gets. */
export function HomeStudio() {
  return <Studio items={items} report={(edits) => {
    const text = write(edits);
    return (
      <div className="sent">
        <div>
          <h3>Your agent gets the exact edit</h3>
          <p>This text changes as you do. In your own app, choose <strong>Send to agent</strong> and it goes to Claude Code, Cursor or Codex, along with the files it needs. The agent then updates your source.</p>
          <p><Link href="/docs/connect">Make visual edits in your app</Link></p>
        </div>
        <div className="code">
          <div className="code-top"><span>What your agent gets, shortened</span>{text && <CopyAction text={text}>Copy</CopyAction>}</div>
          <pre tabIndex={0} aria-label="What your agent gets"><code>{text || "Nothing yet. Pick another style or change a value, and it appears here."}</code></pre>
        </div>
      </div>
    );
  }} />;
}

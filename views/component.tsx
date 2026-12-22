import Link from "next/link";
import type { ReactNode } from "react";
import { OnThisPage } from "../components/on-this-page";
import { Library, Shell } from "../components/shell";
import { Studio } from "../components/studio";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { kinds, type KindId } from "../registry/kinds";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="after" id={id}><h2>{title}</h2>{children}</section>;
}
const List = ({ lines }: { lines: string[] }) => <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;

export function Component({ kind }: { kind: KindId }) {
  const k = kinds[kind];
  return (
    <Shell>
      <Library here={kind} aside={<OnThisPage key={kind} without={[!k.keyboard.length && "keys", !k.motion.length && "movement"].filter(Boolean).join(" ")} />}>
        <h1>{k.title}</h1>
        <p className="lead">{k.about}</p>
        <Studio key={kind} kind={kind}>
          <Section id="good-for" title="Good for"><List lines={k.when} /></Section>
          <Section id="not-for" title="Not for"><List lines={k.whenNot} /></Section>
        </Studio>
        <Section id="options" title="Options">
          <dl className="props">{k.props.map(([name, type, what]) => <div key={name}><dt><code>{name}</code></dt><dd><code>{type}</code><p>{what}</p></dd></div>)}</dl>
        </Section>
        {k.keyboard.length > 0 && <Section id="keys" title="Keys">
          <dl className="props">{k.keyboard.map(([keys, what]) => <div key={keys}><dt>{keys}</dt><dd>{what}</dd></div>)}</dl>
        </Section>}
        <Section id="for-everyone" title="For everyone"><List lines={k.access} /></Section>
        {k.motion.length > 0 && <Section id="movement" title="Movement"><List lines={k.motion} /></Section>}
        <Section id="small-screens" title="Small screens"><List lines={k.responsive} /></Section>
        <Section id="speed" title="Speed"><List lines={k.performance} /></Section>
        <Section id="for-your-agent" title="For your agent">
          <p>When you ask Claude Code or another connected agent for this {k.one}, BlueKit sends the component with instructions for adding it safely. You don't need to explain any of this yourself. Here's what to expect.</p>
          <dl className="notes">{k.agent.notes.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
          <h3>Ask for it like this</h3>
          <div className="ask"><p>{k.agent.ask}</p><CopyAction text={k.agent.ask}>Copy</CopyAction></div>
          <p>New to this? <Link href="/docs/connect">Connect your agent</Link> first.</p>
        </Section>
        <Section id="see-also" title="See also">
          <ul className="related">{k.related.map(([id, what]) => <li key={id}><Link href={`/components/${id}`}>{kinds[id].title}</Link> {what}</li>)}</ul>
        </Section>
      </Library>
    </Shell>
  );
}

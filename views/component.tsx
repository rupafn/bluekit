import { QuietLink as Link } from "../components/link";
import type { ReactNode } from "react";
import { OnThisPage } from "../components/on-this-page";
import { Library, Shell } from "../components/shell";
import { ComponentStudio } from "../components/component-studio";
import { components } from "../packages/bluekit/src/catalog.ts";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { principleById } from "../packages/bluekit/src/intelligence/design/principles.ts";
import { design } from "../registry/design";
import { STARTS } from "../registry/item";
import { kinds, type KindId } from "../registry/kinds";
import { Sources } from "./design";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="after" id={id}><h2>{title}</h2>{children}</section>;
}
const List = ({ lines }: { lines: string[] }) => <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;

export function Component({ kind }: { kind: KindId }) {
  const k = kinds[kind], d = design[kind];
  const first = components.find((c) => (STARTS[kind] ? c.id === STARTS[kind] : c.kind === kind))!;
  const reasons = d.principles.map((id) => principleById(id)!);
  const Names = ({ ids }: { ids: string[] }) => <span className="inline-links">{ids.map((id) => <Link key={id} href={`/components/${id}`}>{kinds[id as KindId].title}</Link>)}</span>;
  return (
    <Shell>
      <Library here={kind} aside={<OnThisPage key={kind} without={[!k.keyboard.length && "keys", !k.motion.length && "movement"].filter(Boolean).join(" ")} />}>
        <h1>{k.title}</h1>
        <p className="lead">{k.about}</p>
        <ComponentStudio key={kind} kind={kind} css={{ [first.id]: first.css }}>
          <Section id="good-for" title="Good for"><List lines={k.when} /></Section>
          <Section id="not-for" title="Not for"><List lines={k.whenNot} /></Section>
        </ComponentStudio>
        <details className="why" id="design-reasons">
          <summary>Design intelligence<span>Why it works, where it goes and common mistakes</span></summary>
          <div>
            <h3>Where it goes</h3><p>{d.compose}</p>
            <h3>Common mistakes</h3><List lines={d.mistakes} />
            <h3>The reasons</h3>
            <dl className="notes">{reasons.map((p) => <div key={p.id}><dt><Link href={`/design/principles/${p.id}`}>{p.name}</Link></dt><dd>{p.summary}</dd></div>)}</dl>
            <h3>States it handles</h3><p>{d.states.join(", ")}.</p>
            <h3>Works well with</h3><p><Names ids={d.pairs} /></p>
            <h3>Instead of this</h3><p><Names ids={d.alternatives} /></p>
            <h3>Sources</h3><Sources ids={[...new Set(reasons.flatMap((p) => p.references.slice(0, 1)))]} />
          </div>
        </details>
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

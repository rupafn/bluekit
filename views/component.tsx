import { Library, Shell } from "../components/shell";
import { Studio } from "../components/studio";
import { kinds, type KindId } from "../registry/kinds";

export function Component({ kind }: { kind: KindId }) {
  const { title, about, props, access } = kinds[kind];
  return (
    <Shell>
      <Library here={kind}>
        <h1>{title}</h1>
        <p className="lead">{about}</p>
        <Studio key={kind} kind={kind} />
        <section className="after">
          <h2>Props</h2>
          <dl className="props">{props.map(([name, type, what]) => <div key={name}><dt><code>{name}</code></dt><dd><code>{type}</code><p>{what}</p></dd></div>)}</dl>
        </section>
        <section className="after">
          <h2>Accessibility</h2>
          <ul>{access.map((line) => <li key={line}>{line}</li>)}</ul>
        </section>
      </Library>
    </Shell>
  );
}

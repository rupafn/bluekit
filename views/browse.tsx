import { QuietLink as Link } from "../components/link";
import { Library, Shell } from "../components/shell";
import { components, kinds as facts } from "../packages/bluekit/src/catalog-index.ts";
import { kinds, kindsByName } from "../registry/kinds";
import previews from "../registry/previews.json";
import "../registry/preview-styles";

const pictures = previews as Record<string, { width?: number; html: string }>;

export function Browse() {
  return (
    <Shell>
      <Library>
        <h1>Components</h1>
        <p className="lead">{Object.keys(kinds).length} components in {components.length} styles. They use your app's own font, and every one can be changed before you add it.</p>
        <div className="grid sheet">
          {kindsByName.map((id) => {
            const styles = facts[id].variants.length, { width, html } = pictures[id];
            return (
              <article className="pick" key={id}>
                {/* Made by the build from the same components. It's only to look at, so it needs no JavaScript. */}
                <div className="show" inert><div style={{ width }} dangerouslySetInnerHTML={{ __html: html }} /></div>
                <h2><Link href={`/components/${id}`}>{kinds[id].title}</Link></h2>
                <p>{styles > 1 ? `${styles} styles.` : components.find((c) => c.kind === id)!.note}</p>
              </article>
            );
          })}
        </div>
      </Library>
    </Shell>
  );
}

import type { ReactNode } from "react";
import { BlockGallery } from "../components/blocks/gallery";
import { BlockPlayground } from "../components/blocks/playground";
import { Code } from "../components/code";
import { QuietLink as Link } from "../components/link";
import { MotionSide } from "../components/motion/side";
import { Frame, Shell } from "../components/shell";
import { SiteCode } from "../components/site-code";
import { SourceCode } from "../components/source-code";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { BloomMark } from "../components/bloom/mark";
import { findBloom } from "../packages/bluekit/src/bloom.ts";
import { blockCategories, blocks, findBlock } from "../packages/bluekit/src/blocks.ts";
import { find } from "../packages/bluekit/src/catalog.ts";
import { principleById } from "../packages/bluekit/src/intelligence/design/principles.ts";
import type { MotionItem } from "../packages/bluekit/src/types.ts";
import { kinds, type KindId } from "../registry/kinds";
import { Sources } from "./design";

const Side = ({ here }: { here?: string }) => <MotionSide here={here} root="/blocks" what="blocks" all="All blocks" categories={blockCategories} items={blocks.map(({ id, title, category, tags }) => ({ id, title, category, tags }))} />;
const List = ({ lines }: { lines: string[] }) => <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section className="after" id={id}><h2>{title}</h2>{children}</section>;
const TABS = [["preview", "Preview"], ["installation", "Installation"], ["code", "Code"], ["connect", "Connect it"], ["options", "Options"], ["design-intelligence", "Design intelligence"], ["for-everyone", "For everyone"], ["for-your-agent", "For your agent"]] as const;
/** A component or another block, by id. */
const other = (id: string) => { const piece = findBloom(id); if (piece) return { href: `/bloom/${id}`, title: piece.title, about: piece.about }; const block = findBlock(id); return block ? { href: `/blocks/${id}`, title: block.title, about: block.about } : { href: `/components/${id}`, title: kinds[id as KindId].title, about: kinds[id as KindId].about }; };

export function BlocksHome() {
  return (
    <Shell>
      <Frame label="Blocks" side={<Side />}>
        <h1>Blocks</h1>
        <p className="lead blk-lead">Whole sections for the React app you already have. Try them here, change the words and colours, and add the ones you need. Each brings only its own files.</p>
        <BlockGallery categories={blockCategories} items={blocks.map(({ id, title, about, category, tags, demo, preview, collection }) => ({ id, title, about, category, tags, demo, preview: preview!, collection }))} />
      </Frame>
    </Shell>
  );
}

export function BlockDetail({ item }: { item: MotionItem }) {
  const { id, name, title, props } = item, show = (value: unknown) => (value === undefined || value === "" ? "" : ` Starts as ${JSON.stringify(value)}.`);
  const own = props.filter((p) => !LOOK.has(p.name)), look = props.filter((p) => LOOK.has(p.name)), reasons = item.principles!.map((p) => ({ ...p, principle: principleById(p.id)! }));
  const bloomy = item.collection === "bloom", from = item.components!.map((c) => findBloom(c) ? { id: c, to: `/bloom/${c}`, title: `Bloom ${findBloom(c)!.title}` } : ({ id: c, to: `/components/${find(c)!.kind}`, title: find(c)!.name === kinds[find(c)!.kind as KindId].title ? find(c)!.name : `${find(c)!.name} ${kinds[find(c)!.kind as KindId].title.toLowerCase()}` }));
  return (
    <Shell>
      <Frame label="Blocks" side={<Side here={id} />}>
        <h1>{title}</h1>
        <p className="lead">{item.about}</p>
        {bloomy && <p className="blk-in"><Link href="/bloom/blocks"><BloomMark /> One of the Bloom blocks</Link></p>}
        <nav className="mo-tabs" aria-label="Main parts of this page">{TABS.map(([to, label]) => <a key={to} href={`#${to}`}>{label}</a>)}</nav>
        <div id="preview" className="mo-anchor"><BlockPlayground key={id} item={{ id, name, title, props, controls: item.controls, demo: item.demo, inside: item.inside, wire: item.wire, situations: item.situations, preview: item.preview, collection: item.collection }} /></div>
        <Part id="installation" title="Installation">
          <SiteCode tabs={[{ name: "Install", code: `npx shadcn@latest add "{site}/r/${id}.json"` }]} />
          <p className="mo-after">It puts the block in components/bluekit, with {item.shared.map((f) => `${f}.tsx`).join(", ")}{from.length ? " and the BlueKit components it's built from" : ""}. Files that other blocks share are only there once. In a project without TypeScript, you get .jsx files.</p>
          {from.length > 0 && <><h3>Built from</h3><p className="inline-links">{from.map((c) => <Link key={c.id} href={c.to}>{c.title}</Link>)}</p></>}
          <h3>What it needs</h3><p>React 18 or newer, and nothing else. {bloomy ? "Text uses the font of your page, and headings use --bloom-display or a serif that's already on the device. To use another, load it and pass titleFont." : "It uses the fonts of the page it's on."}</p>
          {item.art && <><h3>Drawings</h3><p>{item.art} They come as code with the block, only the ones it uses, and you can use them in your own projects. Set decoration to none to leave them all out.</p></>}
        </Part>
        <Part id="code" title="Code">
          <p>The whole block, in TypeScript and JavaScript.</p>
          <SourceCode first={item.tsx} files={[...(["tsx", "jsx", "css"] as const).map((part) => ({ name: `${id}.${part}`, id, part })), ...item.shared.filter((s) => s === "block-kit" || s === "bloom-block").flatMap((s) => [{ name: `${s}.tsx`, id: s, part: "tsx" as const }, { name: `${s}.css`, id: s, part: "css" as const }])]} />
        </Part>
        <Part id="connect" title="Connect it">
          <p>The block handles the screen. Your project handles the rest.</p>
          <Code tabs={[{ name, code: item.usage }]} />
          <div className="blk-needs"><List lines={item.needs!} /></div>
        </Part>
        <Part id="options" title="Options">
          <dl className="props">{own.map((p) => <div key={p.name}><dt><code>{p.name}</code></dt><dd><code>{p.type}</code><p>{p.about}{p.required ? " Always needed." : show(p.default)}</p></dd></div>)}</dl>
          <details className="why blk-look"><summary>Look<span>{bloomy ? "Colours, drawings, type and space, the same for every Bloom block" : "Colours, corners and space, the same for every block"}</span></summary><div><dl className="props">{look.map((p) => <div key={p.name}><dt><code>{p.name}</code></dt><dd><code>{p.type}</code><p>{p.about}{show(p.default)}</p></dd></div>)}</dl></div></details>
          <h3>States</h3><p>{item.states!.join(", ")}.</p>
        </Part>
        <Part id="design-intelligence" title="Design intelligence">
          <h3>Use it for</h3><List lines={item.uses} />
          <h3>Leave it out of</h3><List lines={item.avoid} />
          <h3>What people see first</h3><p>{item.hierarchy}</p>
          <h3>How it stays easy</h3><p>{item.load}</p>
          <h3>The reasons</h3><dl className="notes">{reasons.map(({ principle, how }) => <div key={principle.id}><dt><Link href={`/design/principles/${principle.id}`}>{principle.name}</Link></dt><dd>{how}</dd></div>)}</dl>
          <h3>Common mistakes</h3><List lines={item.mistakes!} />
          <h3>Getting it right</h3><List lines={item.tips} />
          {item.alternatives!.length > 0 && <><h3>Instead of this</h3><dl className="notes related">{item.alternatives!.map((a) => <div key={a.id}><dt><Link href={other(a.id).href}>{other(a.id).title}</Link></dt><dd>{a.when}</dd></div>)}</dl></>}
          <h3>Sources</h3><Sources ids={[...new Set(reasons.flatMap(({ principle }) => principle.references.slice(0, 1)))]} />
        </Part>
        <Part id="for-everyone" title="For everyone">
          <List lines={item.access} />
          <h3>Keys</h3><dl className="props">{item.keyboard!.map(([keys, what]) => <div key={keys}><dt>{keys}</dt><dd>{what}</dd></div>)}</dl>
          <h3>Small screens</h3><p>{item.mobile} It looks at the room it has, not at the screen, so it also works in a narrow column.</p>
          <h3>With less motion</h3><p>{item.reduced}</p>
        </Part>
        <Part id="for-your-agent" title="For your agent">
          <p>With BlueKit connected, your agent can find this block, bring its files and join it to your own code.</p>
          <div className="ask"><p>{item.ask}</p><CopyAction text={item.ask!}>Copy</CopyAction></div>
          <div className="ask"><p>Add BlueKit&apos;s {title.toLowerCase()} and match my brand colours, using the tokens in this project.</p><CopyAction text={`Add BlueKit's ${title.toLowerCase()} and match my brand colours, using the tokens in this project.`}>Copy</CopyAction></div>
          <p>New to this? <Link href="/docs/agents">Connect your agent</Link> first.</p>
        </Part>
        <Part id="see-also" title="See also"><dl className="notes related">{item.related.map((r) => <div key={r}><dt><Link href={other(r).href}>{other(r).title}</Link></dt><dd>{other(r).about}</dd></div>)}</dl></Part>
      </Frame>
    </Shell>
  );
}
const LOOK = new Set(["className", "style", "theme", "primary", "accent", "paper", "ink", "corners", "density", "shadow", "motion", "palette", "decoration", "artwork", "artSize", "titleFont", "bodyFont", "textSize"]);

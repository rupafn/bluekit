import { QuietLink as Link } from "../components/link";
import type { ReactNode } from "react";
import { Code } from "../components/code";
import { SourceCode } from "../components/source-code";
import { MotionHero } from "../components/motion/hero";
import { Card, Gallery, type CardItem } from "../components/motion/gallery";
import { Playground } from "../components/motion/playground";
import { MotionSide } from "../components/motion/side";
import { OnThisPage } from "../components/on-this-page";
import { Frame, Shell } from "../components/shell";
import { SiteCode } from "../components/site-code";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { motionFit } from "../packages/bluekit/src/intelligence/design/motion.ts";
import { findMotion, motion, motionCategories } from "../packages/bluekit/src/motion.ts";
import type { MotionFact, MotionItem } from "../packages/bluekit/src/types.ts";

const DRAWN: Record<string, string> = { css: "CSS", dom: "CSS transforms, moved by a little code", svg: "SVG and CSS", canvas: "Canvas", webgl: "WebGL" };
const COST: Record<string, string> = { low: "Light", medium: "Medium", high: "Heavy" };
const ASK: Record<string, string> = { "water-ripple": "Add a subtle water ripple effect to my homepage logo.", "cursor-portrait": "Create an interactive portrait that follows my cursor.", "liquid-reveal": "Make my product image emerge from water.", "masked-text-reveal": "Add a sophisticated text reveal to my landing page.", "scroll-reveal": "Recommend subtle animations for my SaaS dashboard.", "particle-logo": "Create a particle animation using my company logo." };
const ask = (item: MotionItem) => ASK[item.id] ?? `Add the BlueKit ${item.title.toLowerCase()} animation to my page.`;

const where = (item: MotionFact) => motionCategories[item.category].title;
/** What keeps drawing by itself is heavy. */
const costOf = (item: MotionFact) => (item.rendering === "webgl" || (item.rendering === "canvas" && item.performance !== "low") ? "heavy" : "light");
/** Light to run, but they need several pictures or a pointer, so they wait for one. */
const ASKS = new Set(["perspective-image", "image-trail", "cursor-portrait"]);
const card = (item: MotionFact): CardItem => ({ id: item.id, title: item.title, about: item.about, category: item.category, also: item.also, where: where(item), tags: item.tags, demo: item.demo, usage: item.usage, cost: costOf(item), play: costOf(item) === "heavy" || ASKS.has(item.id) ? "hover" : "view" });
const Side = ({ here }: { here?: string }) => <MotionSide here={here} categories={motionCategories} items={motion.map(({ id, title, category, also, tags }) => ({ id, title, category, also, tags }))} />;
const List = ({ lines }: { lines: string[] }) => <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;

export function MotionHome() {
  const featured = ["cursor-portrait", "water-ripple", "particle-logo"].map((id) => findMotion(id)!), recent = [...motion].sort((a, b) => b.added.localeCompare(a.added) || Number(b.featured) - Number(a.featured)).slice(0, 8);
  return (
    <Shell>
      <Frame label="Motion" side={<Side />}>
        <div className="mo-top"><h1>BlueKit Motion</h1><p className="lead">Interactive animations and visual effects for React applications. Copy, customise or generate them with your AI coding agent.</p></div>
        <MotionHero />
        <section className="mo-part"><h2>Featured</h2><div className="mo-feature">{featured.map((item) => <Card key={item.id} item={card(item)} />)}</div></section>
        <section className="mo-part"><h2>All animations</h2><Gallery items={motion.map(card)} categories={motionCategories} /></section>
        <section className="mo-part mo-two">
          <div><h2>Recently added</h2><ul className="mo-recent">{recent.map((item) => <li key={item.id}><Link href={`/motion/${item.id}`}>{item.title}</Link><span>{item.about}</span></li>)}</ul></div>
          <div>
            <h2>Install one</h2><p>Each animation comes on its own, with the small files it shares. React is the only thing it needs.</p>
            <SiteCode tabs={[{ name: "Install", code: `npx shadcn@latest add "{site}/r/masked-text-reveal.json"` }]} />
            <h2>Ask your agent</h2><p>Motion is part of the BlueKit MCP server, so there&apos;s nothing extra to set up. If you haven&apos;t yet, <Link href="/docs/agents">connect your agent</Link> first.</p>
            <div className="mo-asks">{Object.values(ASK).map((line) => <div className="ask" key={line}><p>{line}</p><CopyAction text={line}>Copy</CopyAction></div>)}</div>
          </div>
        </section>
      </Frame>
    </Shell>
  );
}

const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section className="after" id={id}><h2>{title}</h2>{children}</section>;
const TABS = [["preview", "Preview"], ["code", "Code"], ["installation", "Installation"], ["customise", "Customisation"], ["design-guidance", "Design guidance"]] as const;

export function MotionDetail({ item }: { item: MotionItem }) {
  const { id, name, title, category, props, controls, demo, inside, triggers } = item, fit = motionFit(id);
  const show = (value: unknown) => (value === undefined || value === "" ? "" : ` Starts as ${JSON.stringify(value)}.`);
  return (
    <Shell>
      <Frame label="Motion" side={<Side here={id} />} aside={<OnThisPage key={id} sections={[["preview", "Preview"], ["code", "Code"], ["installation", "Installation"], ["options", "Options"], ["design-guidance", "Design guidance"], ["for-everyone", "For everyone"], ["small-screens", "Small screens"], ["speed", "Speed"], ["for-your-agent", "For your agent"], ["see-also", "See also"]]} />}>
        <h1>{title}</h1>
        <p className="lead">{item.about}</p>
        <nav className="mo-tabs" aria-label="Main parts of this page">{TABS.map(([to, label]) => <a key={to} href={`#${to}`}>{label}</a>)}</nav>
        <div id="preview" className="mo-anchor"><Playground key={id} item={{ id, name, title, category, props, controls, demo, inside, triggers }} /></div>
        <Part id="code" title="Code">
          <p>The whole component. It&apos;s yours to change.</p>
          <SourceCode first={item.tsx} files={[...(["tsx", "jsx", "css"] as const).map((part) => ({ name: `${id}.${part}`, id, part })), ...item.shared.map((file) => ({ name: `${file}.tsx`, id: file, part: "tsx" as const }))]} />
        </Part>
        <Part id="installation" title="Installation">
          <SiteCode tabs={[{ name: "Install", code: `npx shadcn@latest add "{site}/r/${id}.json"` }]} />
          <p className="mo-after">This adds {id}.tsx, {id}.css and {item.shared.map((f) => `${f}.tsx`).join(", ")} to components/bluekit. Other animations share the last {item.shared.length === 1 ? "file" : "files"}, so you&apos;ll only have {item.shared.length === 1 ? "it" : "them"} once. In a project without TypeScript, you get .jsx files.</p>
          <h3>Example</h3>
          <Code tabs={[{ name: name, code: item.usage }]} />
          {/"\/(motion|examples)\//.test(item.usage) && <p className="mo-after">The pictures in this example are ours. Put the paths to your own there.</p>}
          <p className="mo-after">It needs {item.dependencies.map((d) => (d === "react" ? "React 18 or newer" : d)).join(", ")}, and nothing else.</p>
        </Part>
        <Part id="options" title="Options">
          <dl className="props">{props.map((p) => <div key={p.name}><dt><code>{p.name}</code></dt><dd><code>{p.type}</code><p>{p.about}{p.required ? " Always needed." : show(p.default)}</p></dd></div>)}</dl>
        </Part>
        <Part id="design-guidance" title="Design guidance">
          <h3>Good for</h3><List lines={item.uses} />
          <h3>Not for</h3><List lines={item.avoid} />
          <h3>Getting it right</h3><List lines={item.tips} />
          <h3>Which products</h3>
          {fit.suits.length > 0 && <dl className="notes">{fit.suits.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.why}</dd></div>)}</dl>}
          <p>{fit.suits.length ? "" : "It doesn't belong to one kind of product. Use it when it has something to say. "}{fit.careful.length > 0 && `Think twice in ${fit.careful.map((c) => c.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}, where people need calm and quick answers.`}</p>
        </Part>
        <Part id="for-everyone" title="For everyone"><List lines={item.access} /><h3>With less motion</h3><p>{item.reduced} BlueKit follows the person&apos;s own setting. You can change that with reducedMotion.</p></Part>
        <Part id="small-screens" title="Small screens"><p>{item.mobile}</p></Part>
        <Part id="speed" title="Speed"><p>{COST[item.performance]}. Made with {DRAWN[item.rendering]}. {item.speed}</p></Part>
        <Part id="for-your-agent" title="For your agent">
          <p>With BlueKit connected, your agent can find this, check that it suits your page, and add it with the right settings.</p>
          <div className="ask"><p>{ask(item)}</p><CopyAction text={ask(item)}>Copy</CopyAction></div>
        </Part>
        <Part id="see-also" title="See also"><dl className="notes related">{item.related.map((other) => { const r = findMotion(other)!; return <div key={other}><dt><Link href={`/motion/${other}`}>{r.title}</Link></dt><dd>{r.about}</dd></div>; })}</dl></Part>
      </Frame>
    </Shell>
  );
}

import type { ReactNode } from "react";
import { BlockGallery } from "../components/blocks/gallery";
import { Featured } from "../components/bloom/featured";
import { Plants } from "../components/bloom/plants";
import { Code } from "../components/code";
import { QuietLink as Link } from "../components/link";
import { Catalogue } from "../components/bloom/catalogue";
import { Cover } from "../components/bloom/covers";
import { HeroGarden } from "../components/bloom/hero";
import { Desk, Habits, Invitation, Moments } from "../components/bloom/showcase";
import { Workbench } from "../components/bloom/workbench";
import { PACKAGE } from "../components/config";
import { Playground, type Look } from "../components/motion/playground";
import { MotionSide } from "../components/motion/side";
import { OnThisPage } from "../components/on-this-page";
import { Frame, Shell } from "../components/shell";
import { SiteCode } from "../components/site-code";
import { SourceCode } from "../components/source-code";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { blockCategories, blocks } from "../packages/bluekit/src/blocks.ts";
import { bloom, bloomCategories, findBloom } from "../packages/bluekit/src/bloom.ts";
import { aesthetics } from "../packages/bluekit/src/intelligence/bloom/index.ts";
import type { MotionItem } from "../packages/bluekit/src/types.ts";

const DRAWN: Record<string, string> = { css: "CSS", svg: "SVG and CSS", canvas: "Canvas" }, COST: Record<string, string> = { low: "Light", medium: "Medium", high: "Heavy" };
/** How tall each preview is, so nothing on the page moves while it loads. */
export const TALL: Record<string, number> = { "bloom-button": 340, "butterfly-hover": 440, "wax-seal-reveal": 560, "petal-cursor": 440, "ribbon-reveal": 440, "pressed-flowers": 562, "pearl-loading": 340, "ink-bloom": 500, "handwritten-underline": 340, "growing-garden": 440, "habit-garden": 640, "embroidery-progress": 320, "journal-date-picker": 560, "postage-notification": 340, "scrapbook-gallery": 720, "bloom-bookmark-tabs": 400, "perfume-color-picker": 440, "tea-timer": 500, "botanical-checkbox": 340, "ribbon-toggle": 320 };
/** What the browser needs of each aesthetic, and nothing more. */
export const looks: Look[] = aesthetics.map(({ id, name, light, dark, type }) => ({ id, name, light, dark, fonts: type.google.slice(0, 2).join(" and ") }));
export const playItem = ({ id, name, title, category, props, controls, demo, inside, triggers }: MotionItem) => ({ id, name, title, category, props, controls, demo, inside, triggers });

export const BloomSide = ({ here }: { here?: string }) => <MotionSide here={here} root="/bloom" what="Bloom" all="All of Bloom" categories={bloomCategories} items={bloom.map(({ id, title, category, tags }) => ({ id, title, category, tags })).sort((a, b) => a.title.localeCompare(b.title))} more={{ title: "Aesthetics", list: aesthetics.map((a) => [`/bloom/aesthetics/${a.id}`, a.name]) }} />;
const List = ({ lines }: { lines: string[] }) => <ul>{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
const Part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => <section className="after" id={id}><h2>{title}</h2>{children}</section>;
const TABS = [["preview", "Preview"], ["installation", "Installation"], ["code", "Code"], ["options", "Options"], ["design-guidance", "Design guidance"]] as const;

/** One component. The same order as the Motion pages, with keys, states and aesthetics added. */
export function BloomDetail({ item }: { item: MotionItem }) {
  const { id, name, title, props } = item, show = (value: unknown) => (value === undefined || value === "" ? "" : ` Starts as ${JSON.stringify(value)}.`);
  return (
    <Shell>
      <div className="bloom">
        <Frame label="Bloom" side={<BloomSide here={id} />} aside={<OnThisPage key={id} sections={[["preview", "Preview"], ["installation", "Installation"], ["code", "Code"], ["options", "Options"], ["design-guidance", "Design guidance"], ["aesthetics", "Aesthetics"], ["for-everyone", "For everyone"], ["small-screens", "Small screens"], ["speed", "Speed"], ["for-your-agent", "For your agent"], ["see-also", "See also"]]} />}>
          <h1>{title}</h1>
          <p className="lead">{item.about}</p>
          <nav className="mo-tabs" aria-label="Main parts of this page">{TABS.map(([to, label]) => <a key={to} href={`#${to}`}>{label}</a>)}</nav>
          <div id="preview" className="mo-anchor"><Playground key={id} item={playItem(item)} looks={looks} tall={TALL[id]} /></div>
          <Part id="installation" title="Installation">
            <SiteCode tabs={[{ name: "Install", code: `npx shadcn@latest add "{site}/r/${id}.json"` }]} />
            <p className="mo-after">This adds {id}.tsx, {id}.css and {item.shared.map((f) => `${f}.tsx`).join(", ")} to components/bluekit. Other components share {item.shared.length === 1 ? "the last file" : `the last ${item.shared.length} files`}, so you&apos;ll only have {item.shared.length === 1 ? "it" : "them"} once. In a project without TypeScript, you get .jsx files.</p>
            <h3>Example</h3>
            <Code tabs={[{ name, code: item.usage }]} />
            {/"\/examples\//.test(item.usage) && <p className="mo-after">The pictures in this example are ours. Put the paths to your own there.</p>}
            <p className="mo-after">It needs React 18 or newer, and nothing else.</p>
          </Part>
          <Part id="code" title="Code">
            <p>The whole component, in TypeScript and JavaScript. It&apos;s yours to change.</p>
            <SourceCode first={item.tsx} files={[...(["tsx", "jsx", "css"] as const).map((part) => ({ name: `${id}.${part}`, id, part })), ...item.shared.map((file) => ({ name: `${file}.tsx`, id: file, part: "tsx" as const }))]} />
          </Part>
          <Part id="options" title="Options">
            <dl className="props">{props.map((p) => <div key={p.name}><dt><code>{p.name}</code></dt><dd><code>{p.type}</code><p>{p.about}{p.required ? " Always needed." : show(p.default)}</p></dd></div>)}</dl>
            {item.states!.length > 0 && <><h3>States</h3><p>{item.states!.join(", ")}.</p></>}
          </Part>
          <Part id="design-guidance" title="Design guidance">
            <h3>Good for</h3><List lines={item.uses} />
            <h3>Not for</h3><List lines={item.avoid} />
            <h3>Getting it right</h3><List lines={item.tips} />
          </Part>
          <Part id="aesthetics" title="Aesthetics">
            <p>It follows the --bloom- variables around it, so it takes on whichever look your page has. It&apos;s most at home in these.</p>
            <ul className="bl-looks">{item.aesthetics!.map((a) => <li key={a}><Link href={`/bloom/aesthetics/${a}`}>{aesthetics.find((x) => x.id === a)!.name}</Link></li>)}</ul>
          </Part>
          <Part id="for-everyone" title="For everyone">
            <List lines={item.access} />
            {item.keyboard!.length > 0 && <><h3>Keys</h3><dl className="bl-keys">{item.keyboard!.map(([keys, what]) => <div key={keys}><dt>{keys}</dt><dd>{what}</dd></div>)}</dl></>}
            <h3>With less motion</h3><p>{item.reduced} It follows the person&apos;s own setting. You can change that with reducedMotion.</p>
          </Part>
          <Part id="small-screens" title="Small screens"><p>{item.mobile}</p></Part>
          <Part id="speed" title="Speed"><p>{COST[item.performance]}. Made with {DRAWN[item.rendering]}. {item.speed}</p></Part>
          <Part id="for-your-agent" title="For your agent">
            <p>With BlueKit connected, your agent can find this, check that it suits the page, and match it to your aesthetic.</p>
            <div className="ask"><p>{item.ask}</p><CopyAction text={item.ask!}>Copy</CopyAction></div>
          </Part>
          <Part id="see-also" title="See also"><dl className="notes related">{item.related.map((other) => { const r = findBloom(other)!; return <div key={other}><dt><Link href={`/bloom/${other}`}>{r.title}</Link></dt><dd>{r.about}</dd></div>; })}</dl></Part>
        </Frame>
      </div>
    </Shell>
  );
}

const ASKS = ["Build a personal portfolio using BlueKit Bloom's Vintage Journal aesthetic.", "Create a feminine productivity dashboard with a Habit Garden and an Embroidery Progress Bar.", "Use BlueKit Bloom to design a Quiet Luxury landing page with subtle botanical interactions.", "Add a Bloom Button when a user successfully submits this form.", "Create a Porcelain-inspired website using BlueKit Bloom with blue floral illustrations."];
/** The order people meet them in: loudest first, with quiet ones between. */
const SHELF = ["soft-editorial", "porcelain", "botanical", "french-patisserie", "quiet-luxury", "vintage-journal", "coquette", "midnight-feminine"];

const ROOMS = [["/bloom", "Overview"], ["/bloom#collection", "Components"], ["/bloom/blocks", "Blocks"], ["/bloom#motion", "Motion"], ["/bloom/illustrations", "Illustrations"]] as const;
/** The parts of Bloom, on each of its own pages. */
const Rooms = ({ here }: { here: string }) => <nav className="bl-rooms" aria-label="Bloom">{ROOMS.map(([to, name]) => <Link key={to} href={to} aria-current={here === to ? "page" : undefined}>{name}</Link>)}</nav>;
const bloomBlocks = blocks.filter((b) => b.collection === "bloom");
const FEATURED = ["bloom-task-garden", "bloom-developer-intro", "bloom-invitation", "bloom-focus-timer", "bloom-habit-tracker"];

/** The same blocks as on /blocks, and the same pages for each. This only shows them together. */
export function BloomBlocks() {
  return (
    <Shell>
      <div className="bloom bl-home">
        <Rooms here="/bloom/blocks" />
        <section className="bl-part bl-first"><header><h1>Bloom blocks</h1><p>Whole sections with drawings that do something. They come in eight sets of colours, work with a keyboard, and keep working with every drawing turned off.</p></header>
          <BlockGallery only="bloom" categories={blockCategories} items={bloomBlocks.map(({ id, title, about, category, tags, demo, preview, collection }) => ({ id, title, about, category, tags, demo, preview: preview!, collection }))} />
        </section>
      </div>
    </Shell>
  );
}
/** Every drawing in Bloom, and who made it. */
export function BloomIllustrations() {
  return (
    <Shell>
      <div className="bloom bl-home">
        <Rooms here="/bloom/illustrations" />
        <section className="bl-part bl-first"><header><h1>Illustrations</h1><p>Twelve plants and four flowers, drawn by hand in Procreate by the maker of BlueKit, then traced line by line. They&apos;re code, so they take your colours and can grow.</p></header><Plants /></section>
      </div>
    </Shell>
  );
}

export function BloomHome() {
  const sorted = [...bloom].sort((a, b) => a.title.localeCompare(b.title));
  return (
    <Shell>
      <div className="bloom bl-home">
        <Rooms here="/bloom" />
        <section className="bl-hero">
          <div>
            <h1><span>BlueKit</span> Bloom</h1>
            <p className="bl-tag">Soft aesthetics. Serious engineering.</p>
            <p>A collection of expressive React components, delicate motion and thoughtfully crafted design details for developers building with personality.</p>
            <div className="bl-go"><a className="bl-button" href="#collection">Explore Bloom</a><a className="bl-link" href="#install">Get started</a></div>
          </div>
          <HeroGarden />
        </section>

        <div className="bl-hero-credit"><p className="bl-credit">Every flower in Bloom was drawn by hand in Procreate, then traced line by line so it can draw itself on your page.</p></div>
        <section className="bl-part" id="blocks"><header><h2>Whole sections, in flower</h2><p>These are the real blocks. Finish a task, start the timer or break the seal. <Link href="/bloom/blocks">See all {bloomBlocks.length} Bloom blocks</Link></p></header>
          <Featured items={FEATURED.map((id) => { const b = bloomBlocks.find((b) => b.id === id)!; return { id, title: b.title, about: b.about, demo: b.demo, height: b.preview!.height }; })} />
        </section>
        <section className="bl-part"><h2 className="bl-far">Try these first</h2><Invitation /></section>
        <section className="bl-band"><div className="bl-part"><Habits /></div></section>
        <section className="bl-part"><header><h2>Motion with a reason to move</h2><p>Each one opens, marks or answers something. Then it stops. With reduced motion switched on, everything is simply there.</p></header><Moments /></section>
        <section className="bl-part"><header className="bl-stack"><h2>Controls that do the work</h2><p>Dates, timers, tabs and switches. They work with a keyboard and a screen reader, and send their values with a form.</p></header><Desk /></section>

        <section className="bl-part" id="collection"><header className="bl-stack"><h2>The whole collection</h2><p>Point at a name to see it. Press it for the code, the options and advice on when to leave it out.</p></header>
          <Catalogue items={sorted.map(({ id, title, about, category, tags, aesthetics, demo }) => ({ id, title, about, category, tags, aesthetics: aesthetics!, demo }))} categories={bloomCategories} looks={aesthetics.map(({ id, name }) => ({ id, name }))} />
        </section>

        <section className="bl-part" id="aesthetics"><header><h2>Eight ways to dress it</h2><p>More than colours. Each aesthetic has its own type, spacing, edges and way of moving, with variables that every Bloom component follows.</p></header>
          <ul className="bl-shelf">{SHELF.map((id) => <Cover key={id} look={aesthetics.find((a) => a.id === id)!} />)}</ul>
        </section>

        <section className="bl-part" id="playground"><header><h2>Make it yours</h2><p>Change a component, then copy its code, its install command, the colours or a request for your agent.</p></header>
          <Workbench items={sorted.map((b) => ({ ...playItem(b), props: b.props.map(({ name, required, default: start }) => ({ name, required, default: start, type: "", about: "" })) }))} looks={looks} tall={TALL} />
        </section>

        <section className="bl-part bl-start" id="install">
          <div><h2>Add one</h2><p>A component arrives as files in your project, with the few it shares. It needs React and nothing else.</p>
            <SiteCode tabs={[{ name: "One component", code: `npx shadcn@latest add "{site}/r/bloom-button.json"` }]} />
            <p>Then import it.</p>
            <Code tabs={[{ name: "Example", code: `import { BloomButton } from "@/components/bluekit/bloom-button";\n\n<BloomButton onAction={() => saveRecipe(recipe)}>Save this recipe</BloomButton>` }]} />
          </div>
          <div><h2>Or ask for it</h2><p>Bloom is in the same BlueKit server as everything else. Connect once, and your agent can search it, match an aesthetic, and tell you when a page is better plain.</p>
            <Code tabs={[{ name: "Terminal", code: `npx ${PACKAGE} init` }]} />
            <div className="bl-asks">{ASKS.map((line) => <div key={line}><p>{line}</p><CopyAction text={line}>Copy</CopyAction></div>)}</div>
          </div>
        </section>
      </div>
    </Shell>
  );
}

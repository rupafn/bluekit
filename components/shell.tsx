import type { ReactNode } from "react";
import { kinds as facts } from "../packages/bluekit/src/catalog-index.ts";
import { PACKAGE, REPO } from "./config";
import { QuietLink } from "./link";
import { NavLink } from "./nav-link";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { RepoButton } from "./repo-button";
import { ThemeButton } from "./theme";
import { ShowCurrent } from "./show-current";
import { kinds, kindsByName, type KindId } from "../registry/kinds";

/** The logo. The picture itself is set in site.css. */
export function Mark() {
  return <span className="mark" aria-hidden="true" />;
}
/** A sprig with one open flower, drawn for small sizes. */
export function BloomMark() {
  return (
    <svg className="bloom-mark" viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.6 11.2C10.4 14 9.4 16.6 7.4 19" strokeWidth="1.5" /><path d="M9.5 15.8C11.2 13 14 12.6 16.6 13.8 14.8 16.4 12 17 9.5 15.8Z" fill="currentColor" stroke="none" />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -1.3C-3 -2.7 -3 -5.8 0 -6.5C3 -5.8 3 -2.7 0 -1.3Z" transform={`translate(10.8 7) rotate(${a})`} fill="currentColor" stroke="none" />)}
    </svg>
  );
}
/** The same names in the header and the footer. */
const MENU = [["/components", "Components"], ["/blocks", "Blocks"], ["/motion", "Motion"], ["/bloom", "Bloom"], ["/design", "Design intelligence"], ["/codebase", "Codebase intelligence"], ["/docs", "Docs"]] as const;
const HELP = [["/docs/install", "Install"], ["/docs/agents", "Connect your agent"], ["/docs/connect", "Make visual edits"], ["/docs/skills", "Skills"], ["/docs/troubleshooting", "Troubleshooting"]] as const;
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <QuietLink href="/" className="brand"><Mark /> BlueKit</QuietLink>
        <nav aria-label="Main">
          {MENU.map(([to, name]) => <NavLink key={to} href={to}>{to === "/bloom" && <BloomMark />}{name}</NavLink>)}<ShowCurrent />
        </nav>
        <div className="nav-end"><RepoButton /><ThemeButton /></div>
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <div className="foot-top">
          <div><p>Start in your project</p><div className="command"><code>{`npx ${PACKAGE} init`}</code><CopyAction text={`npx ${PACKAGE} init`}>Copy</CopyAction></div></div>
          <nav aria-label="Footer">
            <ul>{MENU.map(([to, name]) => <li key={to}><QuietLink href={to}>{name}</QuietLink></li>)}</ul>
            <ul>{HELP.map(([to, name]) => <li key={to}><QuietLink href={to}>{name}</QuietLink></li>)}</ul>
            <ul><li><a href={REPO}>GitHub</a></li><li><a href={`https://www.npmjs.com/package/${PACKAGE}`}>npm</a></li><li><a href={`${REPO}/issues`}>Report a problem</a></li></ul>
          </nav>
        </div>
        <div className="foot-end"><span className="brand"><Mark /> © BlueKit 2026</span></div>
      </footer>
    </>
  );
}
/** A list of pages on the left, the page, and an optional list of its sections on the right. */
export function Frame({ label, side, aside, children }: { label: string; side: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="library" data-aside={aside ? "" : undefined}>
      <nav className="side" aria-label={label}>{side}<ShowCurrent /></nav>
      {aside}
      <div className="page">{children}</div>
    </div>
  );
}
export function Library({ here, aside, children }: { here?: KindId; aside?: ReactNode; children: ReactNode }) {
  const links = (
    <>
      <QuietLink href="/components" aria-current={here ? undefined : "page"}>All components</QuietLink>
      <div className="side-group">
        {kindsByName.map((id) => <QuietLink key={id} href={`/components/${id}`} aria-current={here === id ? "page" : undefined}>{kinds[id].title} {facts[id].variants.length > 1 && <small title={`${facts[id].variants.length} styles`}>{facts[id].variants.length}</small>}</QuietLink>)}
      </div>
    </>
  );
  return <Frame label="Components" side={links} aside={aside}>{children}</Frame>;
}

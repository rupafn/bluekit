import type { ReactNode } from "react";
import { kinds as facts } from "../packages/bluekit/src/catalog-index.ts";
import { QuietLink } from "./link";
import { RepoButton } from "./repo-button";
import { ThemeButton } from "./theme";
import { ShowCurrent } from "./show-current";
import { kinds, kindsByName, type KindId } from "../registry/kinds";

/** The logo. The picture itself is set in site.css, because its bars are white on dark pages and black on light ones. */
export function Mark() {
  return <span className="mark" aria-hidden="true" />;
}
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <QuietLink href="/" className="brand"><Mark /> BlueKit</QuietLink>
        <nav aria-label="Main">
          <QuietLink href="/components">Components</QuietLink>
          <QuietLink href="/motion">Motion</QuietLink>
          <QuietLink href="/design">Design intelligence</QuietLink>
          <QuietLink href="/codebase">Codebase intelligence</QuietLink>
          <QuietLink href="/docs">Docs</QuietLink>
        </nav>
        <div className="nav-end"><RepoButton /><ThemeButton /></div>
      </header>
      <main id="main">{children}</main>
      <footer className="foot"><span className="brand"><Mark /> © BlueKit 2026</span><span>Components you can change in the app you already have.</span></footer>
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

import Link from "next/link";
import type { ReactNode } from "react";
import { itemsOf } from "../registry";
import { RepoButton } from "./repo-button";
import { ThemeButton } from "./theme";
import { ShowCurrent } from "./show-current";
import { groupIds, groups, kinds, kindsIn, type KindId } from "../registry/kinds";

/** The logo. The picture itself is set in site.css, because its bars are white on dark pages and black on light ones. */
export function Mark() {
  return <span className="mark" aria-hidden="true" />;
}
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <Link href="/" className="brand"><Mark /> BlueKit</Link>
        <nav aria-label="Main">
          <Link href="/components">Components</Link>
          <Link href="/design">Design intelligence</Link>
          <Link href="/codebase">Codebase intelligence</Link>
          <Link href="/docs">Docs</Link>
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
      <Link href="/components" aria-current={here ? undefined : "page"}>All components</Link>
      {groupIds.map((group) => (
        <div className="side-group" key={group}>
          <h2>{groups[group].title}</h2>
          {kindsIn(group).map((id) => <Link key={id} href={`/components/${id}`} aria-current={here === id ? "page" : undefined}>{kinds[id].title} {itemsOf(id).length > 1 && <small title={`${itemsOf(id).length} styles`}>{itemsOf(id).length}</small>}</Link>)}
        </div>
      ))}
    </>
  );
  return <Frame label="Components" side={links} aside={aside}>{children}</Frame>;
}

import Link from "next/link";
import type { ReactNode } from "react";
import { itemsOf } from "../registry";
import { ShowCurrent } from "./show-current";
import { groupIds, groups, kinds, kindsIn, type KindId } from "../registry/kinds";

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 22 22" aria-hidden="true">
      <rect x="3" y="3" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {[[0, 0], [16, 0], [0, 16], [16, 16]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="6" height="6" fill="var(--pick)" />)}
    </svg>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <Link href="/" className="brand"><Mark /> BlueKit</Link>
        <nav aria-label="Main">
          <Link href="/components">Components</Link>
          <Link href="/docs">Docs</Link>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="foot"><span>BlueKit</span><span>Components you can change in the app you already have.</span></footer>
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

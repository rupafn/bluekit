import "./side-nav.css";

type Props = {
  /** Says what the links are for. Read out, not shown. */
  label: string;
  groups: { title?: string; links: { label: string; href: string; current?: boolean }[] }[];
  className?: string;
};

export function SideNav({ label, groups, className = "" }: Props) {
  return (
    <nav className={`bk-side-nav ${className}`.trim()} aria-label={label}>
      {groups.map((group, i) => (
        <div key={i}>
          {group.title && <p>{group.title}</p>}
          <ul>{group.links.map((link) => <li key={link.href}><a href={link.href} aria-current={link.current ? "page" : undefined}>{link.label}</a></li>)}</ul>
        </div>
      ))}
    </nav>
  );
}

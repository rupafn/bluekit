import "./breadcrumb.css";

type Props = {
  /** From the top of the site to this page. The last one is this page. */
  items: { label: string; href?: string }[];
  className?: string;
};

export function Breadcrumb({ items, className = "" }: Props) {
  return (
    <nav className={`bk-breadcrumb ${className}`.trim()} aria-label="Breadcrumb">
      <ol>
        {items.map((item, i) => (
          <li key={i}>{i === items.length - 1 ? <span aria-current="page">{item.label}</span> : item.href ? <a href={item.href}>{item.label}</a> : item.label}</li>
        ))}
      </ol>
    </nav>
  );
}

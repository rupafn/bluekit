import "./pagination.css";

type Props = {
  page: number;
  pages: number;
  /** Makes the address for a page, such as (n) => `/posts?page=${n}`. */
  href?: (page: number) => string;
  /** Use this in place of href to change page without a new address. */
  onPage?: (page: number) => void;
  className?: string;
};

/** Always shows the first, the last and the ones next to this page. */
function list(page: number, pages: number) {
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return near.flatMap((n, i) => {
    const gap = i ? n - near[i - 1] : 1;
    return gap === 2 ? [n - 1, n] : gap > 2 ? [0, n] : [n];
  });
}

export function Pagination({ page, pages, href, onPage, className = "" }: Props) {
  const go = (to: number, text: string, label: string) => {
    const props = { "aria-label": label, "aria-current": to === page ? ("page" as const) : undefined };
    if (to < 1 || to > pages) return <span aria-disabled="true">{text}</span>;
    return href ? <a href={href(to)} {...props}>{text}</a> : <button type="button" onClick={() => onPage?.(to)} {...props}>{text}</button>;
  };
  return (
    <nav className={`bk-pagination ${className}`.trim()} aria-label="Pages">
      <ul>
        <li>{go(page - 1, "Previous", "Previous page")}</li>
        {list(page, pages).map((n, i) => <li key={n || `gap-${i}`} data-number="">{n ? go(n, String(n), `Page ${n}`) : <span aria-hidden="true">…</span>}</li>)}
        <li className="bk-pagination-short">{page} of {pages}</li>
        <li>{go(page + 1, "Next", "Next page")}</li>
      </ul>
    </nav>
  );
}

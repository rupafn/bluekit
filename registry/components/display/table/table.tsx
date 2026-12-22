import type { ReactNode } from "react";
import "./table.css";

type Row = Record<string, ReactNode>;
type Props = {
  /** Says what the table shows. */
  caption: ReactNode;
  columns: { key: string; label: ReactNode; /** Lines numbers up on the right. */ number?: boolean }[];
  rows: Row[];
  /** The column that names each row, used as its key. Starts as the first one. */
  rowKey?: string;
  hideCaption?: boolean;
  className?: string;
};

export function Table({ caption, columns, rows, rowKey = columns[0]?.key, hideCaption, className = "" }: Props) {
  return (
    <div className={`bk-table-box ${className}`.trim()} role="region" aria-label={typeof caption === "string" ? caption : "Table"} tabIndex={0}>
      <table className="bk-table">
        <caption data-hidden={hideCaption || undefined} data-label>{caption}</caption>
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" data-number={c.number || undefined}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={typeof row[rowKey] === "string" ? row[rowKey] : i}>
              {columns.map((c) => c.key === rowKey
                ? <th key={c.key} scope="row" data-number={c.number || undefined}>{row[c.key]}</th>
                : <td key={c.key} data-number={c.number || undefined}>{row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

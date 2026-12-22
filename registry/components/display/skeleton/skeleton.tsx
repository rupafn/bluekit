import type { CSSProperties } from "react";
import "./skeleton.css";

type Props = {
  /** How many lines of text to stand in for. */
  lines?: number;
  /** A round picture on the left. */
  avatar?: boolean;
  /** One block of this height, for a picture or card, in place of lines. */
  height?: CSSProperties["height"];
  label?: string;
  className?: string;
};

export function Skeleton({ lines = 3, avatar, height, label = "Loading", className = "" }: Props) {
  return (
    <div className={`bk-skeleton ${className}`.trim()} role="status" aria-label={label}>
      {avatar && <i data-round="" />}
      <div>{height ? <i style={{ height }} /> : Array.from({ length: lines }, (_, i) => <i key={i} />)}</div>
    </div>
  );
}

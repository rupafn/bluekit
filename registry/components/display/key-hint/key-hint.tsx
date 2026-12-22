import { Fragment } from "react";
import "./key-hint.css";

type Props = {
  /** The keys to press together, such as ["Ctrl", "K"]. */
  keys: string[];
  className?: string;
};

export function KeyHint({ keys, className = "" }: Props) {
  return (
    <span className={`bk-key-hint ${className}`.trim()}>
      {keys.map((key, i) => <Fragment key={key}>{i > 0 && " "}<kbd>{key}</kbd></Fragment>)}
    </span>
  );
}

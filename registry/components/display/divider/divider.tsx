import "./divider.css";

type Props = {
  /** A word in the middle, such as "or". */
  label?: string;
  className?: string;
};

export function Divider({ label, className = "" }: Props) {
  return label
    ? <div className={`bk-divider ${className}`.trim()} role="separator" aria-label={label}><span data-label>{label}</span></div>
    : <hr className={`bk-divider ${className}`.trim()} />;
}

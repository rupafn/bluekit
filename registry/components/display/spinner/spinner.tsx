import "./spinner.css";

type Props = {
  /** Says what's loading. */
  label?: string;
  /** Shows the words next to the spinner. */
  showLabel?: boolean;
  /** In pixels. */
  size?: number;
  className?: string;
};

export function Spinner({ label = "Loading", showLabel, size = 22, className = "" }: Props) {
  return (
    <span className={`bk-spinner ${className}`.trim()} role="status">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <circle cx="12" cy="12" r="10" opacity="0.2" />
        <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
      </svg>
      <span className="bk-spinner-label" data-hidden={!showLabel || undefined} data-label>{label}</span>
    </span>
  );
}

import type { ReactNode } from "react";
import "./empty-state.css";

type Props = {
  title: ReactNode;
  /** Says what will be here, or what to do next. */
  children?: ReactNode;
  /** A button that fills the space. */
  action?: ReactNode;
  icon?: ReactNode;
  as?: "h2" | "h3" | "h4";
  className?: string;
};

export function EmptyState({ title, children, action, icon, as: Heading = "h3", className = "" }: Props) {
  return (
    <div className={`bk-empty-state ${className}`.trim()}>
      {icon}
      <Heading data-label>{title}</Heading>
      {children && <p>{children}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}

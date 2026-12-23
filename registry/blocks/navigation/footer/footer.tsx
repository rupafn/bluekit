import { useId, type ReactNode } from "react";
import { block, type BlockProps } from "../../block-kit";
import "./footer.css";

type Place = { text: string; href: string };
type Props = BlockProps & {
  /** Your name, or your logo. */
  brand: ReactNode;
  /** The line at the very bottom. */
  copyright: string;
  /** What you do, in one sentence. */
  about?: ReactNode;
  /** Links in named groups. */
  groups?: { name: string; links: Place[] }[];
  /** How people can reach you. */
  contact?: { address?: string; email?: string; phone?: string };
  /** Where else you are. Each needs its name in words. */
  social?: Place[];
  /** Privacy, terms and the like. */
  legal?: Place[];
  /** "expanded" shows everything. "compact" is one or two lines, for apps. */
  variant?: "expanded" | "compact";
};

export function Footer({ brand, copyright, about, groups = [], contact, social = [], legal = [], variant = "expanded", ...look }: Props) {
  const id = useId(), list = (links: Place[]) => <ul>{links.map((l) => <li key={l.href + l.text}><a href={l.href}>{l.text}</a></li>)}</ul>;
  return (
    <footer {...block("footer", look)} data-variant={variant}>
      <div className="bk-footer-in">
        {variant === "expanded" && <div className="bk-footer-top">
          <div className="bk-footer-brand">
            <p>{brand}</p>{about && <p>{about}</p>}
            {contact && <address>{contact.address && <span>{contact.address}</span>}{contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}{contact.phone && <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>}</address>}
          </div>
          {groups.map((group, i) => <nav key={group.name} aria-labelledby={`${id}-${i}`}><h3 id={`${id}-${i}`}>{group.name}</h3>{list(group.links)}</nav>)}
        </div>}
        <div className="bk-footer-end">
          <p>{variant === "compact" && <><strong>{brand}</strong> </>}{copyright}</p>
          {legal.length > 0 && <nav aria-label="Legal">{list(legal)}</nav>}
          {social.length > 0 && <nav aria-label="Elsewhere">{list(social)}</nav>}
        </div>
      </div>
    </footer>
  );
}

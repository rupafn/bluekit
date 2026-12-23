import { QuietLink as Link } from "../components/link";
import type { ReactNode } from "react";
import { OnThisPage, type Sections } from "../components/on-this-page";
import { Frame, Shell } from "../components/shell";

const sets = {
  design: { label: "Design intelligence", pages: [["/design", "Overview"], ["/design/principles", "Design principles"], ["/design/directions", "Design directions"], ["/design/recommendations", "Component recommendations"], ["/design/audit", "UI audit"], ["/design/mobile", "Mobile apps"], ["/design/examples", "Before and after"], ["/design/references", "Research references"]] },
  mobile: { label: "Mobile apps", pages: [["/design/mobile", "Overview"], ["/design/mobile/direction", "Find a direction"], ["/design/mobile/audit", "Check a screen"], ["/design/mobile/principles", "Principles"], ["/design/mobile/guides", "Guides"], ["/design/mobile/habits", "Habits to question"], ["/design/mobile/apps", "Kinds of app"], ["/design/mobile/screens", "Kinds of screen"], ["/design/mobile/examples", "Before and after"], ["/design", "All design intelligence"]] },
  codebase: { label: "Codebase intelligence", pages: [["/codebase", "Overview"], ["/codebase/guidelines", "Architecture guidelines"], ["/codebase/frameworks", "Supported frameworks"], ["/codebase/analysis", "Structure analysis"], ["/codebase/restructuring", "Restructuring preview"], ["/codebase/workflows", "Example workflows"], ["/codebase/privacy", "Approval and privacy"]] },
} as const;

/** A page in one of the intelligence sections. wide gives playgrounds the full width. */
export function Intel({ set, here, title, lead, sections, wide, children }: { set: keyof typeof sets; here: string; title: string; lead: string; sections?: Sections; wide?: boolean; children: ReactNode }) {
  return (
    <Shell>
      <Frame label={sets[set].label} aside={sections && <OnThisPage key={here} sections={sections} />}
        side={<><p className="side-title">{sets[set].label}</p>{sets[set].pages.map(([href, name]) => <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>{name}</Link>)}</>}>
        <article className={wide ? "doc doc-wide" : "doc"}><h1>{title}</h1><p className="lead">{lead}</p>{children}</article>
      </Frame>
    </Shell>
  );
}

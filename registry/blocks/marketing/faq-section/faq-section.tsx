import { useId, type ReactNode } from "react";
import { Accordion } from "../../../components/navigation/accordion/accordion";
import { block, type BlockProps } from "../../block-kit";
import "./faq-section.css";

export type Question = { question: string; answer: ReactNode };
type Props = BlockProps & {
  /** The questions, the most common one first. */
  questions: Question[];
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** Keeps only one answer open at a time. */
  oneAtATime?: boolean;
  /** Opens the first answer to begin with. */
  firstOpen?: boolean;
  /** Where people can ask you something else. Leave it out to hide the link. */
  contactHref?: string;
  /** The words on that link. */
  contactText?: string;
};

export function FaqSection({ questions, title = "Questions people ask", about, oneAtATime = false, firstOpen = true, contactHref, contactText = "Ask us something else", ...look }: Props) {
  const id = useId();
  return (
    <section {...block("faq-section", look)} aria-labelledby={`${id}-title`}>
      <div className="bk-faq-section-in">
        <header><h2 id={`${id}-title`}>{title}</h2>{about && <p>{about}</p>}{contactHref && <p><a href={contactHref}>{contactText}</a></p>}</header>
        <Accordion key={`${oneAtATime}-${firstOpen}`} name={oneAtATime ? id : undefined} items={questions.map((q, i) => ({ title: q.question, content: q.answer, open: firstOpen && i === 0 }))} />
      </div>
    </section>
  );
}

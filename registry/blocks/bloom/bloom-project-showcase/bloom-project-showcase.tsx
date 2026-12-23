"use client";

import { useId, useState, type ReactNode } from "react";
import { Grown, type Drawing } from "../../../bloom/bloom-plant";
import { chrysanthemum } from "../../../bloom/plant-chrysanthemum";
import { gladiolus } from "../../../bloom/plant-gladiolus";
import { unseen } from "../../block-kit";
import { useBloom, type BloomProps } from "../../bloom-block";
import "./bloom-project-showcase.css";

export type ShowcaseProject = {
  title: string;
  about: ReactNode;
  /** The address of a picture. Without one, or if it doesn't load, a cover is drawn. */
  image?: string;
  /** What the picture shows. */
  imageAlt?: string;
  stack?: string[];
  /** What it can be filtered by. */
  category?: string;
  github?: string;
  live?: string;
  /** Shown large, and first. */
  featured?: boolean;
};
type Props = BloomProps & {
  /** The projects, in the order you'd show them. */
  projects: ShowcaseProject[];
  /** The heading. */
  title?: string;
  /** A line under the heading. */
  about?: ReactNode;
  /** Shows a filter if there's more than one category. */
  filters?: boolean;
  /** The words on the filter for everything. */
  allText?: string;
  /** The words on the link to the project itself. */
  liveText?: string;
};
const PLANTS: Drawing[] = [gladiolus, chrysanthemum];

function Picture({ project, at, drawn }: { project: ShowcaseProject; at: number; drawn: boolean }) {
  const [broken, setBroken] = useState("");
  if (project.image && broken !== project.image) return <img src={project.image} alt={project.imageAlt ?? ""} width={960} height={720} loading="lazy" decoding="async" onError={() => setBroken(project.image!)} />;
  return <div className="bk-bloom-project-showcase-cover" aria-hidden="true">{drawn && <svg viewBox="-210 -500 420 500"><Grown drawing={PLANTS[at % PLANTS.length]} height={480} seed={at + 1} line={1.6} /></svg>}<b>{project.title}</b></div>;
}

export function BloomProjectShowcase({ projects, title = "Things I've made", about, filters = true, allText = "Everything", liveText = "Try it", ...look }: Props) {
  const id = useId(), { outer, drawn } = useBloom("bloom-project-showcase", look), [only, setOnly] = useState(""), kinds = [...new Set(projects.flatMap((p) => (p.category ? [p.category] : [])))];
  const shown = projects.filter((p) => !only || p.category === only), order = [...shown.filter((p) => p.featured), ...shown.filter((p) => !p.featured)];
  return (
    <section {...outer} aria-labelledby={`${id}-title`}>
      <div className="bk-bloom-project-showcase-in">
        <header>
          <h2 id={`${id}-title`}>{title}</h2>
          {about && <div className="bk-bloom-project-showcase-about">{about}</div>}
          {filters && kinds.length > 1 && <div className="bk-bloom-project-showcase-kinds" role="group" aria-label="Show">{["", ...kinds].map((k) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)}>{k || allText}</button>)}</div>}
        </header>
        <p role="status" style={unseen}>{only ? `${shown.length} in ${only}` : ""}</p>
        {order.length ? <ul>{order.map((project, i) => (
          <li key={project.title} data-featured={project.featured || undefined}>
            <article aria-labelledby={`${id}-${i}`}>
              <Picture project={project} at={projects.indexOf(project)} drawn={drawn} />
              <div>
                <h3 id={`${id}-${i}`}>{project.title}</h3>
                <div className="bk-bloom-project-showcase-words">{typeof project.about === "string" ? <p>{project.about}</p> : project.about}</div>
                {project.stack && project.stack.length > 0 && <p className="bk-bloom-project-showcase-stack"><span style={unseen}>Made with </span>{project.stack.join(", ")}</p>}
                {(project.live || project.github) && <p className="bk-bloom-project-showcase-links">{project.live && <a href={project.live}>{liveText}<span style={unseen}>: {project.title}</span></a>}{project.github && <a href={project.github}>Code<span style={unseen}> of {project.title}</span></a>}</p>}
              </div>
            </article>
          </li>))}</ul> : <p className="bk-bloom-project-showcase-none">Nothing to show yet.</p>}
      </div>
    </section>
  );
}

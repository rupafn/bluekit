"use client";

import Link from "next/link";
import { Library, Shell } from "../components/shell";
import { items, itemsOf } from "../registry";
import { groupIds, groups, kinds, kindsIn } from "../registry/kinds";

export function Browse() {
  return (
    <Shell>
      <Library>
        <h1>Components</h1>
        <p className="lead">{Object.keys(kinds).length} components in {items.length} styles. They use your app's own font, and every one can be changed before you add it.</p>
        {groupIds.map((group) => (
          <section className="group" key={group}>
            <h2>{groups[group].title}</h2>
            <div className="grid">
              {kindsIn(group).map((id) => {
                const [item, ...others] = itemsOf(id);
                return (
                  <article className="pick" key={id}>
                    <div className="show" inert><div style={{ width: item.width }}>{(item.still ?? item.render)(item.sample)}</div></div>
                    <h3><Link href={`/components/${id}`}>{kinds[id].title}</Link></h3>
                    <p>{others.length ? `${others.length + 1} styles.` : item.note}</p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </Library>
    </Shell>
  );
}

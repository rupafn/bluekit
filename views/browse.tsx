"use client";

import Link from "next/link";
import { Library, Shell } from "../components/shell";
import { items, itemsOf } from "../registry";
import { kinds, type KindId } from "../registry/kinds";

export function Browse() {
  return (
    <Shell>
      <Library>
        <h1>Components</h1>
        <p className="lead">{items.length} styles across {["", "one", "two", "three", "four", "five", "six"][Object.keys(kinds).length] ?? Object.keys(kinds).length} components. They use your app's own font, and every one can be changed before you add it.</p>
        {(Object.keys(kinds) as KindId[]).map((id) => (
          <section className="group" key={id}>
            <h2><Link href={`/components/${id}`}>{kinds[id].title}</Link></h2>
            <div className="grid" data-kind={id}>
              {itemsOf(id).map((item) => (
                <figure key={item.id}>
                  <div className="show">{item.render(item.sample)}</div>
                  <figcaption><strong>{item.name}</strong> {item.note}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </Library>
    </Shell>
  );
}

"use client";

import Link from "next/link";
import { Shell } from "../components/shell";
import { Studio } from "../components/studio";
import { itemsOf } from "../registry";
import { groupIds, groups, isSwap, kinds, kindsIn, swapKinds, type SwapId } from "../registry/kinds";

export function Home() {
  return (
    <Shell>
      <section className="hero">
        <h1>Change the buttons in the app you already have</h1>
        <div>
          <p>Click anything in your running React app. Swap it for a BlueKit component or adjust it in the side panel. Your coding agent then updates your code.</p>
          <p className="links"><Link className="go" href="/docs">Read the docs</Link><Link className="bk-bare-button" href="/components"><span data-label>Browse components</span></Link></p>
        </div>
      </section>
      <div className="wide">
        <Studio />
        <p className="under">Try it. Click a button, the alert or the email field on the left, then change it on the right.</p>
      </div>

      <section className="how">
        <h2>From click to code</h2>
        <ol>
          <li><h3>Pick</h3><p>Open your app with the BlueKit panel and click the button you don't like.</p></li>
          <li><h3>Change</h3><p>Choose a replacement, or set the size, colour and corners. You see it in place, with your own words.</p></li>
          <li><h3>Send</h3><p>Claude, Codex or another agent with MCP support gets the exact files and edits your source.</p></li>
        </ol>
      </section>

      {(Object.keys(swapKinds) as SwapId[]).map((id) => (
        <section className="shelf" key={id}>
          <div><h2><Link href={`/components/${id}`}>{kinds[id].title}s</Link></h2><p>{kinds[id].about}</p></div>
          <div className="shelf-items" data-kind={id}>{itemsOf(id).map((item) => <div key={item.id}>{item.render(id === "alert" ? { ...item.sample, tone: ({ "outline-alert": "success", "banner-alert": "warning", "toast-alert": "error" } as const)[item.id as "toast-alert"] ?? "info" } : item.sample)}</div>)}</div>
        </section>
      ))}
      <section className="shelf">
        <div><h2><Link href="/components">More components</Link></h2><p>The parts most apps need. Add them with one command, or ask your agent for one.</p></div>
        <div className="more">
          {groupIds.map((group) => (
            <div key={group}>
              <h3>{groups[group].title}</h3>
              <ul>{kindsIn(group).filter((id) => !isSwap(id)).map((id) => <li key={id}><Link href={`/components/${id}`}>{kinds[id].title}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </Shell>
  );
}

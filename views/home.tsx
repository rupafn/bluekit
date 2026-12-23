import Likely from "next/link";
import { QuietLink as Link } from "../components/link";
import { Shell } from "../components/shell";
import { HomeStudio, Styles } from "../components/home-parts";
import { PACKAGE } from "../components/config";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";
import { groupIds, groups, isSwap, kinds, kindsIn, swapKinds, type SwapId } from "../registry/kinds";

export function Home() {
  return (
    <Shell>
      <section className="hero">
        <h1>Frontend intelligence for AI coding agents</h1>
        <div>
          <p>React components your agent can use, design guidance it can check its work against, and a careful way to tidy the code you already have.</p>
          <p className="links"><Likely className="go" href="/docs">Read the docs</Likely><Link className="bk-bare-button" href="/components"><span data-label>Browse components</span></Link></p>
          <div className="ask start"><p><code>npx {PACKAGE} init</code></p><CopyAction text={`npx ${PACKAGE} init`}>Copy</CopyAction></div>
          <p className="start-note">Run this in your project to connect Claude Code, Cursor, Codex or VS Code. <Link href="/docs/agents">See the steps</Link>.</p>
        </div>
      </section>
      <div className="wide">
        <HomeStudio />
        <p className="under">This works in your own running app too. Click a button, the alert or the email field on the left, then change it on the right.</p>
      </div>

      <section className="how">
        <h2>From click to code</h2>
        <ol>
          <li><h3>Pick</h3><p>Open your app with the BlueKit panel and click the button you don't like.</p></li>
          <li><h3>Change</h3><p>Choose a replacement, or set the size, colour and corners. You see it in place, with your own words.</p></li>
          <li><h3>Send</h3><p>Claude, Codex or another agent with MCP support gets the exact files and edits your source.</p></li>
        </ol>
      </section>

      <section className="shelf">
        <div><h2><Link href="/motion">Motion</Link></h2><p>40 animations to adjust and copy. Your agent also knows when a page is better without one.</p></div>
        <ul className="ways">
          <li><h3><Link href="/motion/water-ripple">Water that behaves like water</Link></h3><p>Ripples spread, cross and fade over your logo or photo.</p></li>
          <li><h3><Link href="/motion/cursor-portrait">A portrait that looks at you</Link></h3><p>Nine pictures of your own, and it follows the pointer.</p></li>
          <li><h3><Link href="/motion/pop-reveal">A small sign that it worked</Link></h3><p>For the moment something is paid, saved or sent.</p></li>
        </ul>
      </section>
      <section className="shelf">
        <div><h2><Link href="/design">Design intelligence</Link></h2><p>Helps your agent choose a direction before it builds, and check the result after.</p></div>
        <ul className="ways">
          <li><h3><Link href="/design/directions">A direction that fits the product</Link></h3><p>A clinic, a shop and a code tool shouldn't look the same.</p></li>
          <li><h3><Link href="/design/audit">An audit with evidence</Link></h3><p>The line, the reason and a fix. Taste is kept apart from accessibility.</p></li>
          <li><h3><Link href="/design/principles">Principles with their limits</Link></h3><p>25 ideas, how well each is supported, and when to ignore it.</p></li>
        </ul>
      </section>
      <section className="shelf">
        <div><h2><Link href="/codebase">Codebase intelligence</Link></h2><p>Reads how your project is organised and suggests the least that would help. Often that's nothing.</p></div>
        <ul className="ways">
          <li><h3><Link href="/codebase/analysis">See how a project fits together</Link></h3><p>Its pattern, names, imports and circles.</p></li>
          <li><h3><Link href="/codebase/restructuring">Approve each move</Link></h3><p>Folders before and after, with every import that would change. Nothing moves without your yes.</p></li>
        </ul>
      </section>

      {(Object.keys(swapKinds) as SwapId[]).map((id) => (
        <section className="shelf" key={id}>
          <div><h2><Link href={`/components/${id}`}>{kinds[id].title}s</Link></h2><p>{kinds[id].about}</p></div>
          <Styles kind={id} />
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

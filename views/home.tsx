import { QuietLink as Link } from "../components/link";
import { Shell } from "../components/shell";
import { HomeHero } from "../components/home-hero";
import { EarlyBirds } from "../components/early-birds";
import { Explore, type Feature } from "../components/explore";
import { HomeStudio } from "../components/home-parts";
import { motion } from "../packages/bluekit/src/motion.ts";
import { kinds } from "../registry/kinds";

const features: Feature[] = [
  { id: "components", name: "Components", short: `${Object.keys(kinds).length} to choose from`, alt: "A segmented control, a star rating and a progress bar on blue", title: "Components that become your code", about: "Buttons, forms, tables, menus and the rest. The files go into your project, use your font and stay yours to change.", href: "/components", go: "Browse components" },
  { id: "motion", name: "Motion", short: `${motion.length} animations`, alt: "Layers of blue paper hills and pine trees under a pale sun", title: "Motion you can tune", about: "Water, paper, light and type that move well. Set the speed and strength on the page, then copy it. Your agent also knows when a page is better without.", href: "/motion", go: "See the animations" },
  { id: "editor", name: "Visual editor", short: "Click it, change it", alt: "A selected button with its corners, background and padding listed below", title: "Edit the app you already have", about: "Click a button in your running app and change its size, colour, corners or words. Your agent gets the exact edit and the file it belongs in.", href: "/docs/connect", go: "Make a visual edit" },
  { id: "design", name: "Design intelligence", short: "Advice with reasons", alt: "The same letters in faint and dark green, with their contrast, and a note that the text on line 14 is too faint", title: "A second pair of eyes", about: "Your agent picks a direction that suits the product before it builds. Afterwards it checks the page, and names the line, the reason and the fix.", href: "/design", go: "See how it decides" },
  { id: "codebase", name: "Codebase intelligence", short: "Nothing moves without you", alt: "A folder list where total.ts moves from utils to checkout", title: "Tidy up without the rewrite", about: "It reads how your project is organised and suggests the smallest change that would help. You approve every move first.", href: "/codebase", go: "See an analysis" },
  { id: "agents", name: "Your agent", short: "One command", alt: "A terminal running npx bluekitmcp init, which asks which coding agents to connect", title: "Works with the agent you use", about: "Claude Code, Cursor, Codex and VS Code. One command connects them. It shows you every change before it writes, and it needs no account or key.", href: "/docs/agents", go: "Connect your agent" },
];

export function Home() {
  return (
    <Shell>
      <HomeHero />
      <section className="early">
        <div>
          <h2>Blocks are next. Early birds hear first.</h2>
          <p>We're building whole sections you can add to a page and adjust by clicking, the way you do with a button today. Leave your email and you'll know the day the first ones are ready, along with new components and motion.</p>
        </div>
        <div>
          <EarlyBirds />
          <p className="early-note">We only write when there's something new to use. You can leave the list at any time.</p>
        </div>
      </section>
      <Explore features={features} />
      <section className="how">
        <h2>From click to code</h2>
        <ol>
          <li><h3>Pick</h3><p>Open your app with the BlueKit panel and click the button you don't like.</p></li>
          <li><h3>Change</h3><p>Choose a replacement, or set the size, colour and corners. You see it in place, with your own words.</p></li>
          <li><h3>Send</h3><p>Claude, Codex or another agent with MCP support gets the exact files and edits your source.</p></li>
        </ol>
      </section>
      <div className="wide last">
        <HomeStudio />
        <p className="under">Try it here. Click a button, the alert or the email field on the left, then change it on the right. <Link href="/docs/connect">Do this in your own app</Link>.</p>
      </div>
    </Shell>
  );
}

import { QuietLink as Link } from "../components/link";
import { Shell } from "../components/shell";
import { HomeHero } from "../components/home-hero";
import { EarlyBirds } from "../components/early-birds";
import { Explore, type Feature } from "../components/explore";
import { HomeStudio } from "../components/home-parts";
import { Code } from "../components/code";
import { PACKAGE } from "../components/config";
import { blockFacts } from "../packages/bluekit/src/blocks-index.ts";
import { motion } from "../packages/bluekit/src/motion.ts";
import { kinds } from "../registry/kinds";
import { Ask, Step, Steps } from "./docs";

const features: Feature[] = [
  { id: "components", name: "Components", short: `${Object.keys(kinds).length} to choose from`, alt: "A segmented control, a star rating and a progress bar on blue", title: "Components that become your code", about: "Buttons, forms, tables, menus and the rest. The files go into your project, use your font and stay yours to change.", href: "/components", go: "Browse components" },
  { id: "blocks", name: "Blocks", short: `${blockFacts.length} whole sections`, alt: "A shopping cart with two products and a total on teal", title: "Whole sections, ready to connect", about: "Sign-in, pricing, a cart, settings, a chat with an assistant. Each handles waiting, mistakes and small screens. You bring the data.", href: "/blocks", go: "Browse blocks" },
  { id: "motion", name: "Motion", short: `${motion.length} animations`, alt: "Layers of blue paper hills and pine trees under a pale sun", title: "Motion you can tune", about: "Water, paper, light and type that move well. Set the speed and strength on the page, then copy it. Your agent also knows when a page is better without.", href: "/motion", go: "See the animations" },
  { id: "bloom", name: "Bloom", short: "Soft, and well made", alt: "Hand-drawn garden flowers in pink, peach and violet on pale rose", title: "BlueKit Bloom", about: "Flowers that open when a form is sent, letters under wax, tea that keeps time. Twenty components and eight aesthetics, for work with some personality.", href: "/bloom", go: "Visit Bloom" },
  { id: "editor", name: "Visual editor", short: "Click it, change it", alt: "A selected button with its corners, background and padding listed below", title: "Edit the app you already have", about: "Click a button in your running app and change its size, colour, corners or words. Your agent gets the exact edit and the file it belongs in.", href: "/docs/connect", go: "Make a visual edit" },
  { id: "design", name: "Design intelligence", short: "Advice with reasons", alt: "The same letters in faint and dark green, with their contrast, and a note that the text on line 14 is too faint", title: "A second pair of eyes", about: "Your agent picks a direction that suits the product before it builds. Afterwards it checks the page, and names the line, the reason and the fix.", href: "/design", go: "See how it decides" },
  { id: "codebase", name: "Codebase intelligence", short: "Nothing moves without you", alt: "A folder list where total.ts moves from utils to checkout", title: "Tidy up without the rewrite", about: "It reads how your project is organised and suggests the smallest change that would help. You approve every move first.", href: "/codebase", go: "See an analysis" },
  { id: "agents", name: "Your agent", short: "One command", alt: "A terminal running npx bluekitmcp init, which asks which coding agents to connect", title: "Works with the agent you use", about: "Claude Code, Cursor, Codex and VS Code. One command connects them. It shows you every change before it writes, and it needs no account or key.", href: "/docs/agents", go: "Connect your agent" },
];

export function Home() {
  return (
    <Shell>
      <HomeHero />
      <div className="early-band">
        <section className="early">
          <div>
            <h2>Blocks are here. Early birds hear what's next.</h2>
            <p><Link href="/blocks">Thirty-two whole sections</Link>, from a sign-in form to a garden of tasks that grows. Change the words and colours, then add them to your app. We'll write when there are more.</p>
          </div>
          <div>
            <EarlyBirds />
            <p className="early-note">Only when there's something new to use. Leave the list at any time.</p>
          </div>
        </section>
      </div>
      <section className="try" id="try">
        <div className="try-top">
          <h2>Change something</h2>
          <p>Click the button, the alert or the email field. Swap it for another style, or choose <strong>Adjust</strong> to set its size, colour and corners.</p>
        </div>
        <HomeStudio />
      </section>
      <Explore features={features} />
      <section className="begin">
        <div>
          <h2>Put it in your own project</h2>
          <p>You need a React app and Node.js 22.6 or newer. There's no account and no API key, and everything runs on your computer.</p>
          <p>Only want one component? <Link href="/docs/install#with-shadcn">Add it with shadcn</Link>.</p>
        </div>
        <Steps>
          <Step title="Connect your agent"><p>It asks which agents you use, shows every change, and writes nothing until you say yes.</p><Code tabs={[{ name: "Terminal, in your project's folder", code: `npx ${PACKAGE} init` }]} /></Step>
          <Step title="Open your agent again and test it"><Ask>Use BlueKit to list available button components.</Ask></Step>
          <Step title="Add the visual editor"><p>It only loads while you're developing.</p><Ask>Set up BlueKit in this project.</Ask></Step>
        </Steps>
      </section>
    </Shell>
  );
}

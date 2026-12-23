import { QuietLink as Link } from "../components/link";
import type { ReactNode } from "react";
import { OnThisPage, type Sections } from "../components/on-this-page";
import { REPO } from "../components/config";
import { Frame, Shell } from "../components/shell";
import { SiteCode } from "../components/site-code";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";

const pages = [
  ["/docs", "Start here"],
  ["/docs/install", "Install with shadcn"],
  ["/docs/skills", "Teach your agent"],
  ["/docs/agents", "Connect your agent"],
  ["/docs/connect", "Change your running app"],
] as const;

export function Docs({ here, title, lead, sections, children }: { here: (typeof pages)[number][0]; title: string; lead: string; sections?: Sections; children: ReactNode }) {
  return (
    <Shell>
      <Frame label="Docs" aside={sections && <OnThisPage key={here} sections={sections} />}
        side={pages.map(([href, name]) => <Link key={href} href={href} aria-current={here === href ? "page" : undefined}>{name}</Link>)}>
        <article className="doc"><h1>{title}</h1><p className="lead">{lead}</p>{children}</article>
      </Frame>
    </Shell>
  );
}
export const Steps = ({ children }: { children: ReactNode }) => <ol className="steps">{children}</ol>;
export const Step = ({ title, children }: { title: string; children: ReactNode }) => <li><h3>{title}</h3>{children}</li>;
export const Ask = ({ children }: { children: string }) => <div className="ask"><p>{children}</p><CopyAction text={children}>Copy</CopyAction></div>;

export function DocsHome() {
  return (
    <Docs here="/docs" title="Start here" lead="BlueKit helps you and your coding agent build React apps that don't look generated. There are four ways to use it. Each works without the others.">
      <ul className="ways">
        <li>
          <h2><Link href="/docs/install">Add a component</Link></h2>
          <p>Pick a button, alert or input on this site, change it, and add it to your project with one shadcn command. No agent needed.</p>
          <p className="time">Best if you want one good component now.</p>
        </li>
        <li>
          <h2><Link href="/docs/skills">Teach your agent to design</Link></h2>
          <p>Add the BlueKit skills, a set of design rules, to your project. Your agent reads them before it builds a page.</p>
          <p className="time">Best if your agent's pages all look the same.</p>
        </li>
        <li>
          <h2><Link href="/docs/connect">Change your running app</Link></h2>
          <p>Click a button in your own app, swap or restyle it in a side panel, and your agent updates the code.</p>
          <p className="time">Best if you already have an app and want to improve it.</p>
        </li>
        <li>
          <h2><Link href="/design">Get design and project advice</Link></h2>
          <p>Once you <Link href="/docs/agents">connect your agent</Link>, it can also plan a page, check it, and review how your project is organised.</p>
          <p className="time">Best if you build with an agent every day.</p>
        </li>
      </ul>
      <h2>What you need</h2>
      <ul>
        <li><a href="https://nodejs.org">Node.js</a> 22.6 or newer. Check with <code>node -v</code>.</li>
        <li>A React app that runs in a browser, such as Next.js or Vite. TypeScript or JavaScript both work.</li>
        <li>For the other ways, a coding agent such as Claude Code, Cursor or Codex. <Link href="/docs/agents">Connect it</Link> once.</li>
      </ul>
      <p>BlueKit doesn't work in React Native screens, because its components use HTML and CSS.</p>
    </Docs>
  );
}

export function DocsInstall() {
  return (
    <Docs here="/docs/install" title="Install with shadcn" lead="Add a BlueKit component to your project with the shadcn command line tool. The code goes into your own folder, so you can change anything."
      sections={[["add-your-first", "Add your first one"], ["what-you-get", "What you get"], ["short-names", "Use short names"], ["javascript", "Without TypeScript"], ["install-help", "If something goes wrong"]]}>
      <h2 id="add-your-first">Add your first one</h2>
      <Steps>
        <Step title="Open your project">
          <p>In a terminal, go to the folder that has your <code>package.json</code>.</p>
          <SiteCode tabs={[{ name: "Terminal", code: "cd your-project" }]} />
        </Step>
        <Step title="Set up shadcn, once">
          <p>Skip this if your project already has a file called <code>components.json</code>.</p>
          <SiteCode tabs={[{ name: "Terminal", code: "npx shadcn@latest init" }]} />
          <p>It asks a few questions. The suggested answers are fine.</p>
        </Step>
        <Step title="Choose a component">
          <p>Open <Link href="/components">Components</Link> and pick one. Change its colour, size or corners in the side panel if you like. The command at the top of the page includes your changes.</p>
        </Step>
        <Step title="Run the command">
          <p>Copy it from the component's page and run it in your project. For the Solid button, it looks like this:</p>
          <SiteCode tabs={[{ name: "Terminal", code: `npx shadcn@latest add "{site}/r/solid-button.json"` }]} />
        </Step>
        <Step title="Use it">
          <p>Import it into any page.</p>
          <SiteCode tabs={[{ name: "app/page.tsx", code: `import { SolidButton } from "@/components/bluekit/solid-button";\n\nexport default function Page() {\n  return <SolidButton>Book a place</SolidButton>;\n}` }]} />
          <p>In Next.js, add <code>&quot;use client&quot;</code> at the top of the page if you give the button an <code>onClick</code>.</p>
        </Step>
      </Steps>

      <h2 id="what-you-get">What you get</h2>
      <p>Two files for each component, and no extra packages.</p>
      <SiteCode tabs={[{ name: "Your project", code: `components/\n└── bluekit/\n    ├── solid-button.tsx   the component\n    └── solid-button.css   how it looks` }]} />
      <p>To change the look later, edit the <code>.css</code> file. It's ordinary CSS with one class for each part.</p>

      <h2 id="short-names">Use short names</h2>
      <p>If you'll add several components, tell shadcn where BlueKit is. Add this to your <code>components.json</code>, next to the settings already there:</p>
      <SiteCode tabs={[{ name: "components.json", code: `"registries": {\n  "@bluekit": "{site}/r/{name}.json"\n}` }]} />
      <p>Then you can add them by name:</p>
      <SiteCode tabs={[{ name: "Terminal", code: "npx shadcn@latest add @bluekit/solid-button @bluekit/note-alert @bluekit/basic-input" }]} />

      <h2 id="javascript">Without TypeScript</h2>
      <p>Set <code>{`"tsx": false`}</code> in <code>components.json</code>. The same command then gives you <code>.jsx</code> files with no types.</p>

      <h2 id="install-help">If something goes wrong</h2>
      <dl className="notes">
        <div><dt>It asks to create components.json</dt><dd>shadcn isn't set up in this project yet. Do step 2 first.</dd></div>
        <div><dt>Your app can't find @/components</dt><dd>Your project uses a different path. Look at <code>aliases</code> in <code>components.json</code>, or import the file with a relative path such as <code>../components/bluekit/solid-button</code>.</dd></div>
        <div><dt>It can't reach the address</dt><dd>If the address starts with <code>http://localhost</code>, the BlueKit website has to be running on your computer.</dd></div>
        <div><dt>The button looks different in your app</dt><dd>Your own CSS may be changing every button. Look for a rule such as <code>.form button</code> and make it more specific.</dd></div>
      </dl>
    </Docs>
  );
}

const tree = (folder: string) => `your-project/\n└── ${folder}/\n    └── skills/\n        └── bluekit/\n            ├── SKILL.md         start here, read every time\n            └── references/\n                ├── layout.md    structure and spacing\n                ├── type.md      fonts and headings\n                ├── color.md     colour, borders and shadows\n                ├── words.md     headings, buttons and errors\n                ├── controls.md  forms and keyboard use\n                └── motion.md    movement`;

export function DocsSkills() {
  return (
    <Docs here="/docs/skills" title="Teach your agent to design" lead="BlueKit skills are design rules that your coding agent reads before it builds a page. Add them once, and you don't have to keep typing “make it look less generic”."
      sections={[["add-the-skills", "Add the skills"], ["build-with-them", "Build with them"], ["what-they-teach", "What they teach"], ["your-own-rules", "Add your own rules"], ["always-on", "Make them always on"], ["update-them", "Update them"], ["skills-help", "If something goes wrong"]]}>
      <h2 id="add-the-skills">Add the skills</h2>
      <Steps>
        <Step title="Open your project">
          <p>In a terminal, go to the project your agent works on.</p>
          <SiteCode tabs={[{ name: "Terminal", code: "cd your-project" }]} />
        </Step>
        <Step title="Run one command">
          <p>Choose your agent. You don't need to set up shadcn first.</p>
          <SiteCode tabs={[
            { name: "Claude Code", code: `npx shadcn@latest add "{site}/r/bluekit-skills.json"` },
            { name: "Codex or Cursor", code: `npx shadcn@latest add "{site}/r/bluekit-skills-codex.json"` },
            { name: "Grok Build", code: `npx shadcn@latest add "{site}/r/bluekit-skills-grok.json"` },
            { name: "From GitHub", code: `npx skills add ${REPO.replace("https://github.com/", "")}` },
          ]} />
          <p>The GitHub option uses a different tool, which asks which agents you have.</p>
        </Step>
        <Step title="Check the files are there">
          <p>You should now have this folder. Its name starts with a dot, so Finder hides it. Your code editor shows it.</p>
          <SiteCode tabs={[{ name: "Claude Code", code: tree(".claude") }, { name: "Codex or Cursor", code: tree(".agents") }, { name: "Grok Build", code: tree(".grok") }]} />
        </Step>
        <Step title="Start your agent again">
          <p>Close your agent and open it in the same folder, so it finds the skills. Then ask:</p>
          <Ask>Which skills can you use in this project?</Ask>
          <p>The answer should include <strong>bluekit</strong>. That's all the setup there is.</p>
        </Step>
      </Steps>

      <h2 id="build-with-them">Build with them</h2>
      <Steps>
        <Step title="Ask for a page">
          <p>Your agent should pick up the skill by itself when the work is about design. Naming it makes sure. Give it the real content, because that's what makes a page look like yours.</p>
          <Ask>Use the bluekit skill. Build a pricing page for my pottery studio. One class is $48, four classes are $160, and a monthly pass is $190. Use the fonts and colours already in this project.</Ask>
        </Step>
        <Step title="Ask for a review">
          <p>This also works on pages you made before. Ask for the list first, so you decide what changes.</p>
          <Ask>Review the home page against the bluekit skill. List what breaks a rule, with the file and the reason. Don't change anything yet.</Ask>
        </Step>
        <Step title="Choose what to fix">
          <Ask>Fix 1, 3 and 4. Leave the rest as it is.</Ask>
        </Step>
      </Steps>

      <h2 id="what-they-teach">What they teach</h2>
      <dl className="notes">
        <div><dt>Layout</dt><dd>Choose the structure from the content, not three equal cards every time.</dd></div>
        <div><dt>Type</dt><dd>Use your fonts, a few clear sizes, and no small label above each heading.</dd></div>
        <div><dt>Colour</dt><dd>Keep one accent for things people can click. No gradients, glow or thick coloured edges.</dd></div>
        <div><dt>Words</dt><dd>Say something exact. Never make up customers, quotes or numbers.</dd></div>
        <div><dt>Forms and controls</dt><dd>Real labels, helpful errors, and everything works with a keyboard.</dd></div>
        <div><dt>Motion</dt><dd>Move things to explain a change, not to decorate.</dd></div>
      </dl>
      <p>Each file has examples of what to avoid and what to do. Here's one from Words:</p>
      <SiteCode tabs={[
        { name: "Before", code: `<h1>Elevate your creative journey</h1>\n<p>Unlock your potential with our powerful platform.</p>\n<button>Get started</button>` },
        { name: "After", code: `<h1>Learn to throw a pot in one Saturday</h1>\n<p>Two hours, eight people, clay and firing included. $48.</p>\n<button>Book a place</button>` },
      ]} />

      <h2 id="your-own-rules">Add your own rules</h2>
      <p>Make a file called <code>brand.md</code> in the <code>references</code> folder. Your agent reads it first, and it wins over the BlueKit rules.</p>
      <SiteCode tabs={[{ name: "references/brand.md", code: `# Our brand\n\n- Headings use Fraunces. Everything else uses Work Sans.\n- Main colour: #14342B. Accent: #E0B400. Background: #FFFFFF.\n- Corners are 10px on buttons and 16px on cards.\n- We say "class", never "workshop" or "session".\n- Buttons start with a verb: "Book a place".` }]} />
      <p>Or let your agent write the first version:</p>
      <Ask>Look at this project's fonts, colours, spacing and wording. Write them as short rules in the bluekit skill's references/brand.md. Ask me about anything that isn't consistent.</Ask>

      <h2 id="always-on">Make them always on</h2>
      <p>Agents decide for themselves when to open a skill. To make sure they use this one, add a line to the file your agent reads at the start of every chat. For Claude Code that's <code>CLAUDE.md</code>. For Codex, Cursor and most others it's <code>AGENTS.md</code>.</p>
      <SiteCode tabs={[{ name: "CLAUDE.md or AGENTS.md", code: `Before you build or change a page, screen or component, use the bluekit skill.\nCheck your work against its checklist before you say you're done.` }]} />
      <p>If you <Link href="/docs/agents">connect BlueKit to your agent</Link>, it can also get the same rules through the connection, without these files.</p>

      <h2 id="update-them">Update them</h2>
      <p>Run the same command again. If you changed a BlueKit file yourself, shadcn asks before it replaces it. Your <code>brand.md</code> is never touched, so keep your own rules there.</p>

      <h2 id="skills-help">If something goes wrong</h2>
      <dl className="notes">
        <div><dt>Your agent doesn't list bluekit</dt><dd>Open it in the folder that has the <code>.claude</code>, <code>.agents</code> or <code>.grok</code> folder, and start a new chat.</dd></div>
        <div><dt>It lists the skill but doesn't follow it</dt><dd>Start your message with “Use the bluekit skill”, then add the always on lines above.</dd></div>
        <div><dt>The page still looks generic</dt><dd>Give it real words, prices and photos, and write a <code>brand.md</code>. Rules can stop bad habits, but your content is what makes a page yours.</dd></div>
        <div><dt>You use a different agent</dt><dd>If it reads skills, copy the <code>bluekit</code> folder to where it looks for them. If not, paste <code>SKILL.md</code> into its rules file.</dd></div>
      </dl>
    </Docs>
  );
}

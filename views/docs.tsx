import { QuietLink as Link } from "../components/link";
import type { ReactNode } from "react";
import { OnThisPage, type Sections } from "../components/on-this-page";
import { PACKAGE, REPO } from "../components/config";
import { Frame, Shell } from "../components/shell";
import { SiteCode } from "../components/site-code";
import { CopyAction } from "../registry/components/action_buttons/copy-action/copy-action";

const pages = [
  ["/docs", "Start here"],
  ["/docs/install", "Install BlueKit"],
  ["/docs/skills", "Teach your agent"],
  ["/docs/agents", "Connect your agent"],
  ["/docs/connect", "Make visual edits"],
  ["/docs/troubleshooting", "Troubleshooting"],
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
          <h2><Link href="/docs/install#with-shadcn">Add a component</Link></h2>
          <p>Pick a button, alert or input on this site, change it, and add it to your project with one shadcn command. No agent needed.</p>
          <p className="time">Best if you want one good component now.</p>
        </li>
        <li>
          <h2><Link href="/docs/skills">Teach your agent to design</Link></h2>
          <p>Add the BlueKit skills, a set of design rules, to your project. Your agent reads them before it builds a page.</p>
          <p className="time">Best if your agent's pages all look the same.</p>
        </li>
        <li>
          <h2><Link href="/docs/connect">Make visual edits</Link></h2>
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
    <Docs here="/docs/install" title="Install BlueKit" lead="There are two ways to add BlueKit to your project: with npm, through your coding agent, or with shadcn, one component at a time. Both put the code in your own folder, so you can change anything."
      sections={[["choose", "Which one to use"], ["with-npm", "Install with npm"], ["visual-edits", "Make visual edits"], ["one-version", "Keep one version"], ["with-shadcn", "Install with shadcn"], ["what-you-get", "What you get"], ["short-names", "Use short names"], ["javascript", "Without TypeScript"], ["install-help", "If something goes wrong"]]}>
      <h2 id="choose">Which one to use</h2>
      <dl className="notes">
        <div><dt><a href="#with-npm">npm</a>, if you build with a coding agent</dt><dd>Claude Code, Cursor, Codex or VS Code can then find components, add them and change them for you. It also gives your agent animations, design advice and the visual editor.</dd></div>
        <div><dt><a href="#with-shadcn">shadcn</a>, if you want to add components yourself</dt><dd>You copy a command from this site and run it. You don't need an agent.</dd></div>
      </dl>
      <p>You can use both in the same project.</p>

      <h2 id="with-npm">Install with npm</h2>
      <Steps>
        <Step title="Check Node.js">
          <p>You need version 22.6 or newer. If yours is older, get a new one from <a href="https://nodejs.org">nodejs.org</a>.</p>
          <SiteCode tabs={[{ name: "Terminal", code: "node -v" }]} />
        </Step>
        <Step title="Open your project">
          <p>In a terminal, go to the folder that has your app's <code>package.json</code>.</p>
          <SiteCode tabs={[{ name: "Terminal", code: "cd your-project" }]} />
        </Step>
        <Step title="Run the set-up command">
          <SiteCode tabs={[{ name: "Terminal", code: `npx ${PACKAGE} init` }]} />
          <p>npx comes with Node.js. It downloads BlueKit from npm and starts it, so there's nothing to install first. If it asks to install <code>{PACKAGE}</code>, type <code>y</code>.</p>
        </Step>
        <Step title="Answer its questions">
          <p>Choose your agent, then press Enter to set up only this project. It shows the change it will make. Type <code>y</code> to write it.</p>
        </Step>
        <Step title="Start your agent in this folder">
          <p>If your agent is already open, quit it first. It only looks for BlueKit when it starts. Then do this for the agent you chose:</p>
          <dl className="notes">
            <div><dt>Claude Code</dt><dd>In the same terminal, type <code>claude</code> and press Enter. When it says it found a new MCP server, choose <strong>Use this MCP server</strong>. This is Claude Code in the terminal, not the Claude desktop app.</dd></div>
            <div><dt>Codex</dt><dd>In the same terminal, type <code>codex</code> and press Enter. If it asks whether you trust the project, say yes.</dd></div>
            <div><dt>Cursor</dt><dd>Open your project's folder. In the sidebar, choose <strong>Customize</strong>, then <strong>MCPs</strong>, and turn bluekit on if it's off.</dd></div>
            <div><dt>VS Code</dt><dd>Open your project's folder, and trust it if it asks.</dd></div>
          </dl>
        </Step>
        <Step title="Check that it works">
          <p>Type this in your agent's chat, not in the terminal's command line:</p>
          <Ask>Use BlueKit to list available button components.</Ask>
          <p>You should get a list with Solid button, Outline button and others. If your agent asks to use a BlueKit tool, allow it.</p>
          <p>If you like, check the whole set-up as well. This changes nothing:</p>
          <SiteCode tabs={[{ name: "Terminal", code: `npx ${PACKAGE} doctor` }]} />
        </Step>
        <Step title="Add your first component">
          <p>Say what you want and where:</p>
          <Ask>Add the BlueKit solid button to my home page.</Ask>
          <p>Your agent adds the files to your project and uses the button on the page.</p>
        </Step>
      </Steps>
      <p>For manual settings and help with each agent, see <Link href="/docs/agents">Connect your agent</Link>.</p>

      <h2 id="visual-edits">Make visual edits</h2>
      <p>You can change things by clicking them in your own app instead of describing them. Finish <a href="#with-npm">Install with npm</a> first, because your agent runs the side panel.</p>
      <Steps>
        <Step title="Add the panel to your app, once">
          <p>Ask your agent:</p>
          <Ask>Set up BlueKit in this project.</Ask>
          <p>It adds one script that only loads while you're developing. People who visit your live site never see it.</p>
        </Step>
        <Step title="Open your app in the browser">
          <p>Start your app the way you usually do, such as <code>npm run dev</code>, in a second terminal window. Keep your agent open in the first. Then open the app, or reload it, and choose <strong>BlueKit</strong> at the bottom right.</p>
        </Step>
        <Step title="Ask your agent to watch">
          <p>Say this once each time you start your agent. It then waits for your changes, so you don't have to type anything else.</p>
          <Ask>Watch BlueKit.</Ask>
        </Step>
        <Step title="Click something and change it">
          <p><strong>Replace</strong> swaps it for a BlueKit component. <strong>Adjust</strong> changes its size, colour, corners or text. You see the change straight away, but your code stays the same for now.</p>
        </Step>
        <Step title="Send it to your agent">
          <p>Choose <strong>Send to agent</strong> in the panel. Your agent changes the code, and the panel says <strong>Done</strong>. If your agent asks to edit a file, allow it.</p>
        </Step>
      </Steps>
      <p>The <Link href="/docs/connect">visual edits guide</Link> shows how to add the panel yourself, and what to do if it doesn't appear.</p>

      <h2 id="one-version">Keep one version</h2>
      <p><a href="#with-npm">Install with npm</a> uses the newest BlueKit. If you want everyone on your team to use the same version, install it in the project before you run the set-up command:</p>
      <SiteCode tabs={[{ name: "npm", code: `npm install --save-dev ${PACKAGE}\nnpx ${PACKAGE} init` }]} />
      <p>Your agent then starts the version in your <code>package.json</code>. To move to the newest one:</p>
      <SiteCode tabs={[{ name: "npm", code: `npm install --save-dev ${PACKAGE}@latest` }]} />
      <p>Installing the package doesn't let you import components from it. <code>{`import { SolidButton } from "${PACKAGE}"`}</code> won't work. Components are copied into your project, by your agent or by shadcn.</p>

      <h2 id="with-shadcn">Install with shadcn</h2>
      <p>BlueKit's components are its own code, written in React and CSS. They install with the shadcn CLI and use its registry format. BlueKit isn't affiliated with shadcn.</p>
      <Steps>
        <Step title="Open your project">
          <p>In a terminal, go to the folder that has your app's <code>package.json</code>.</p>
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
      <p>Both ways give you two files for each component, and no extra packages.</p>
      <SiteCode tabs={[{ name: "Your project", code: `components/\n└── bluekit/\n    ├── solid-button.tsx   the component\n    └── solid-button.css   how it looks` }]} />
      <p>To change the look later, edit the <code>.css</code> file. It's ordinary CSS with one class for each part.</p>

      <h2 id="short-names">Use short names</h2>
      <p>This is for shadcn. If you'll add several components, tell shadcn where BlueKit is. Add this to your <code>components.json</code>, next to the settings already there:</p>
      <SiteCode tabs={[{ name: "components.json", code: `"registries": {\n  "@bluekit": "{site}/r/{name}.json"\n}` }]} />
      <p>Then you can add them by name:</p>
      <SiteCode tabs={[{ name: "Terminal", code: "npx shadcn@latest add @bluekit/solid-button @bluekit/note-alert @bluekit/basic-input" }]} />

      <h2 id="javascript">Without TypeScript</h2>
      <p>With npm, your agent gets <code>.jsx</code> files if your project has no <code>tsconfig.json</code>. With shadcn, set <code>{`"tsx": false`}</code> in <code>components.json</code>, and the same command gives you <code>.jsx</code> files.</p>

      <h2 id="install-help">If something goes wrong</h2>
      <p>Run <code>npx {PACKAGE} doctor</code> in your project. It finds most problems and says how to fix them. <Link href="/docs/troubleshooting">Troubleshooting</Link> has the rest.</p>
      <dl className="notes">
        <div><dt>npx says “could not determine executable to run”</dt><dd>npx is using an old or empty copy of BlueKit. Run <code>npx {PACKAGE}@latest init</code>.</dd></div>
        <div><dt>BlueKit says there's no project here</dt><dd>Go to the folder that has your app's <code>package.json</code>, and run the command again.</dd></div>
        <div><dt>Your agent doesn't list the buttons</dt><dd><Link href="/docs/agents#agent-help">Check the connection</Link>.</dd></div>
        <div><dt>shadcn asks to create components.json</dt><dd>shadcn isn't set up in this project yet. Do step 2 of <a href="#with-shadcn">Install with shadcn</a> first.</dd></div>
        <div><dt>Your app can't find @/components</dt><dd>Your project uses a different path. Look at <code>aliases</code> in <code>components.json</code>, or import the file with a relative path such as <code>../components/bluekit/solid-button</code>.</dd></div>
        <div><dt>shadcn can't reach the address</dt><dd>If the address starts with <code>http://localhost</code>, the BlueKit website has to be running on your computer.</dd></div>
        <div><dt>The button looks different in your app</dt><dd>Your own CSS may be changing every button. Look for a rule such as <code>.form button</code> and make it more specific.</dd></div>
      </dl>
    </Docs>
  );
}

const tree = (folder: string) => `your-project/\n└── ${folder}/\n    └── skills/\n        └── bluekit/\n            ├── SKILL.md         start here, read every time\n            └── references/\n                ├── layout.md    structure and spacing\n                ├── type.md      fonts and headings\n                ├── color.md     colour, borders and shadows\n                ├── words.md     headings, buttons and errors\n                ├── controls.md  forms and keyboard use\n                ├── motion.md    movement\n                └── mobile.md    React Native and Expo apps`;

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

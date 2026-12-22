import { QuietLink as Link } from "../components/link";
import { Code } from "../components/code";
import { StructureLab } from "../components/intel/labs";
import { ARCHITECTURES } from "../packages/bluekit/src/intelligence/architecture/analyze.ts";
import { Ask, Step, Steps } from "./docs";
import { Intel } from "./intel";

const List = ({ of }: { of: string[] }) => <ul>{of.map((l) => <li key={l}>{l}</li>)}</ul>;

export function CodebaseHome() {
  return (
    <Intel set="codebase" here="/codebase" title="Codebase intelligence" lead="BlueKit reads how your React project is organised and tells you what's worth tidying. Often that's nothing, and it says so."
      sections={[["how-it-works", "How it works"], ["start-here", "Start here"], ["what-it-finds", "What it finds"], ["codebase-limits", "What it can't do"]]}>
      <h2 id="how-it-works">How it works</h2>
      <Steps>
        <Step title="It reads"><p>Your framework, folders, names, aliases and how files import each other. It never runs or changes your code.</p></Step>
        <Step title="It suggests the least"><p>A few moves that follow the pattern you already have. Each one has a reason, a risk and the option to leave it.</p></Step>
        <Step title="You choose"><p>You see the folders before and after, and every import that would change. Say yes to all of it, some of it or none.</p></Step>
        <Step title="Your agent does it"><p>Only what you approved. Then BlueKit checks that nothing is broken and nothing else changed.</p></Step>
      </Steps>
      <h2 id="start-here">Start here</h2>
      <p><Link href="/docs/connect">Connect BlueKit to your agent</Link>, open it in your project, and ask:</p>
      <Ask>Review how my React project is organised. Don't change anything.</Ask>
      <p>Or <Link href="/codebase/analysis">try it on an example</Link> first.</p>
      <h2 id="what-it-finds">What it finds</h2>
      <dl className="notes">
        <div><dt>Things to look at</dt><dd>Files that import each other in a circle, the same code written twice, features that reach into each other, imports that point nowhere, and tokens set in several places.</dd></div>
        <div><dt>Things it can plan to move</dt><dd>A component outside the components folder, a shared part that lives in one feature, a part about one feature that sits in shared, and a file named unlike the rest.</dd></div>
        <div><dt>Only suggestions</dt><dd>Very large components, deep folders, several ways of styling, and files nothing seems to use. It never tells you to delete a file.</dd></div>
      </dl>
      <h2 id="codebase-limits">What it can't do</h2>
      <List of={["It can't see paths written as plain text, such as in scripts or config.", "It can't be sure a file is unused. Frameworks and other projects may load it.", "It doesn't run your type check, tests or build. Your agent does, and reports the real result."]} />
    </Intel>
  );
}
export function Guidelines() {
  return (
    <Intel set="codebase" here="/codebase/guidelines" title="Architecture guidelines" lead="There's no single right folder structure. The best one is usually the one you have, used consistently." sections={[["patterns", "Patterns it knows"], ["rules-it-follows", "Rules it follows"], ["when-to-move", "When a move is worth it"]]}>
      <h2 id="patterns">Patterns it knows</h2>
      <dl className="notes">{Object.values(ARCHITECTURES).map((a) => <div key={a.name}><dt>{a.name}</dt><dd>{a.what}</dd></div>)}</dl>
      <h2 id="rules-it-follows">Rules it follows</h2>
      <List of={["Make the smallest change that helps.", "Keep your pattern, your names and your import style.", "Never move routes, or files a framework finds by name.", "Never move the files other projects import.", "Move a component's test and styles with it.", "Never suggest deleting a file, and never overwrite one.", "Don't add folders to a small app.", "If the project is fine, say so and stop."]} />
      <h2 id="when-to-move">When a move is worth it</h2>
      <Code tabs={[
        { name: "Worth it", code: `src/\n├── PriceTag.tsx          used by three pages\n├── components/\n│   ├── ClassCard.tsx\n│   ├── FilterPanel.tsx\n│   └── SideBar.tsx\n└── pages/\n\nPeople look for PriceTag in components, and it isn't there.` },
        { name: "Not worth it", code: `src/\n├── App.jsx\n├── Button.jsx\n└── index.css\n\nThree files. A components folder for one button adds a step\nand helps nobody.` },
      ]} />
      <p>A general part, such as a text field, stays in the shared folder even if only one feature uses it today. BlueKit suggests moving it only if it's clearly about that feature.</p>
    </Intel>
  );
}
export function Frameworks() {
  const rows = [
    ["Next.js, App Router", "next in package.json, and pages in app/", "page, layout, route, loading and the other special files stay where they are. So do middleware and proxy files."],
    ["Next.js, Pages Router", "next in package.json, and files in pages/", "Everything in pages/ is a route, so it stays."],
    ["Vite", "vite in package.json, or a vite.config file", "Reads aliases that are written plainly in the config. Aliases built by code or a plugin aren't seen."],
    ["React, other tools", "react in package.json", "Works from folders and imports alone."],
    ["Several packages in one repository", "More than one package.json", "Follows imports between packages by name. Files a package exports stay where they are."],
  ];
  return (
    <Intel set="codebase" here="/codebase/frameworks" title="Supported frameworks" lead="JavaScript and TypeScript both work. Here's how BlueKit recognises each setup, and what it's careful with.">
      <dl className="props">{rows.map(([name, how, care]) => <div key={name}><dt>{name}</dt><dd><p>Recognised by: {how}.</p><p className="soft">{care}</p></dd></div>)}</dl>
      <h2>Aliases</h2>
      <p>Paths from <code>tsconfig.json</code> and <code>jsconfig.json</code> work, including files they extend. When a file moves, imports keep their style: an alias stays an alias, and a relative path stays relative.</p>
      <h2>Not covered yet</h2>
      <List of={["Remix and React Router's file-based routes aren't treated as special. Check any plan that touches a routes folder.", "Vue, Svelte and Angular files aren't read.", "Aliases set only in Webpack or Babel."]} />
    </Intel>
  );
}
export function Analysis() {
  return <Intel wide set="codebase" here="/codebase/analysis" title="Structure analysis" lead="Pick an example project and see what BlueKit makes of it. This is the real analysis, run on invented files."><StructureLab mode="analysis" /></Intel>;
}
export function Restructuring() {
  return <Intel wide set="codebase" here="/codebase/restructuring" title="Restructuring preview" lead="This is what you'd see before anything moves. Tick the changes you'd approve, and the plan follows. In the second example, some changes need others."><StructureLab mode="plan" /></Intel>;
}
export function Workflows() {
  return (
    <Intel set="codebase" here="/codebase/workflows" title="Example workflows" lead="What to say, and what should happen. They're for Claude Code, Cursor, Codex and other agents that support MCP." sections={[["organise", "Organise a project"], ["new-page", "Build a new page"], ["existing-page", "Improve a page"], ["your-agent", "Set up your agent"]]}>
      <h2 id="organise">Organise a project</h2>
      <Steps>
        <Step title="Ask for a review"><Ask>Review how my React project is organised.</Ask><p>You get what works, what doesn't and a short plan if one is needed. No file changes.</p></Step>
        <Step title="Choose"><Ask>Approve changes 1, 3 and 4.</Ask><p>If one of those needs another change, you're shown a new plan and asked again.</p></Step>
        <Step title="Let your agent apply it"><p>It checks for work you haven't committed, makes only those moves, and updates the imports. It shouldn't commit or push for you.</p></Step>
        <Step title="Read the report"><p>Which checks ran, which didn't, and what was already broken before.</p></Step>
      </Steps>
      <h2 id="new-page">Build a new page</h2>
      <Ask>Build a page where parents can book a school meeting. They're usually on a phone. Use our existing colours, and check it when you're done.</Ask>
      <h2 id="existing-page">Improve a page</h2>
      <Ask>Improve src/pages/Dashboard.tsx without changing what it does. Tell me what's already good, then show me the plan.</Ask>
      <h2 id="your-agent">Set up your agent</h2>
      <p>The <Link href="/docs/connect">connect page</Link> has the commands. Start your agent in your project's folder, because that's the only folder BlueKit will read. To use it well without being reminded, <Link href="/design#always-on">add a few lines to your agent's instructions</Link>.</p>
      <p>Some agents also list BlueKit's three ready-made prompts: build a page, improve a page, and organise a project.</p>
    </Intel>
  );
}
export function Privacy() {
  return (
    <Intel set="codebase" here="/codebase/privacy" title="Approval and privacy" lead="You decide what changes. Your code stays on your computer, apart from what your own agent reads." sections={[["what-counts", "What counts as a yes"], ["what-it-reads", "What it reads"], ["what-leaves", "What leaves your computer"], ["settings", "Settings"], ["hosted", "On a hosted server"]]}>
      <h2 id="what-counts">What counts as a yes</h2>
      <p>Moving files needs a clear yes to the exact plan you were shown.</p>
      <div className="do-dont"><div><h3>A yes</h3><List of={["Approve all of it.", "Approve changes 1 and 3."]} /></div><div><h3>Not a yes</h3><List of={["Analyse my project.", "Review my folders.", "How can I organise this?", "Suggest improvements."]} /></div></div>
      <p>BlueKit's own tools only read. They can't move, edit or delete a file, or run a command. Your agent makes the changes, so its own permission settings apply as well. BlueKit tells your agent to wait for your yes, but it can't force it to. Keep your agent's confirmation prompts on.</p>
      <p>If a file changes after the plan was made, the plan is out of date. BlueKit says so, and the agent should make a new one.</p>
      <h2 id="what-it-reads">What it reads</h2>
      <List of={["Only the folder your agent started in, or the folders you allow.", "Code, styles, package.json and tsconfig.json. Other files are known only by name.", "Never .env files, keys or credentials. Their names aren't passed on either.", "Not node_modules, .git, builds, coverage or anything in .gitignore.", "Not through links that lead outside the folder."]} />
      <h2 id="what-leaves">What leaves your computer</h2>
      <p>BlueKit makes no network requests to analyse your code, and saves nothing. Plans are kept in memory until it stops. The results go to your coding agent, which may send them to its AI provider, like anything else it reads.</p>
      <h2 id="settings">Settings</h2>
      <dl className="props">{[["BLUEKIT_ROOTS", "The folders it may read. Separate them with a colon, or a semicolon on Windows."], ["BLUEKIT_MAX_FILES", "The most files to look at. Starts at 4000."], ["BLUEKIT_MAX_FILE_KB", "Skip files larger than this. Starts at 300."], ["BLUEKIT_MAX_RESPONSE", "The most characters in one answer. Starts at 40000."], ["BLUEKIT_HOSTED", "Set it to 1 to turn off all file reading."]].map(([k, v]) => <div key={k}><dt><code>{k}</code></dt><dd>{v}</dd></div>)}</dl>
      <p>You can also add a <code>.bluekitignore</code> file. It works like <code>.gitignore</code>.</p>
      <h2 id="hosted">On a hosted server</h2>
      <p>A server on the internet can't see your files, and BlueKit doesn't pretend to. With file reading off, your agent looks at the project itself and sends only file names and the code that matters.</p>
    </Intel>
  );
}

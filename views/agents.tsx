import type { ReactNode } from "react";
import { Code } from "../components/code";
import { ON_NPM, PACKAGE, REPO, RUN_MCP } from "../components/config";
import { QuietLink as Link } from "../components/link";
import { CLIENTS } from "../packages/bluekit/src/clients.ts";
import { snippet } from "../packages/bluekit/src/config-edit.ts";
import { Tabs } from "../registry/components/navigation/tabs/tabs";
import { Ask, Docs, Step, Steps } from "./docs";

const [command, ...args] = RUN_MCP.split(" "), run = { command, args };
/** The set-up command. Until BlueKit is on npm, it runs from the download. */
const INIT = `${ON_NPM ? `npx ${PACKAGE}` : RUN_MCP} init`;
const { claude, cursor, codex, vscode } = CLIENTS;
// These come from the program itself, so the page always shows what the command writes.
const file = (place: Parameters<typeof snippet>[0]) => snippet(place, run);

function Agent({ client, own, name, code, yours, note, works, trouble }: { /** The word after --client. */ client?: string; /** The agent's own command for adding a server. */ own?: { about: ReactNode; code: string }; name: string; code: string; yours: ReactNode; note?: ReactNode; works: ReactNode; trouble: [string, ReactNode][] }) {
  return (
    <div className="agent">
      {client && <><h3>With one command</h3><p>Run this in your project's folder.</p><Code tabs={[{ name: "Terminal", code: `${INIT} --client ${client}` }]} /></>}
      {own && <><h3>With the agent's own command</h3><p>{own.about}</p><Code tabs={[{ name: "Terminal", code: own.code }]} /></>}
      <h3>By hand</h3>
      <p>{yours}</p>
      <Code tabs={[{ name, code }]} />
      {note && <p>{note}</p>}
      <h3>When it works</h3>
      {works}
      <h3>If it doesn't</h3>
      <dl className="notes">{trouble.map(([what, fix]) => <div key={what}><dt>{what}</dt><dd>{fix}</dd></div>)}</dl>
    </div>
  );
}

export function Agents() {
  return (
    <Docs here="/docs/agents" title="Connect your agent" lead="Give Claude Code, Cursor, Codex, VS Code or another coding agent BlueKit's components, animations and design advice. It takes about two minutes, and there's no account or API key."
      sections={[["set-it-up", "Set it up"], ["your-agent", "Steps for your agent"], ["test-it", "Test it"], ["options", "Command options"], ["your-system", "Mac, Windows and Linux"], ["update-remove", "Update or remove it"], ["agent-help", "If something goes wrong"]]}>
      <h2 id="set-it-up">Set it up</h2>
      <Steps>
        {!ON_NPM && (
          <Step title="Get BlueKit">
            <p>BlueKit runs on your own computer. Download it once and install it. You need <a href="https://nodejs.org">Node.js</a> 22.6 or newer.</p>
            <Code tabs={[{ name: "Terminal", code: `git clone ${REPO}.git bluekit\ncd bluekit\nnpm install\npwd` }]} />
            <p>The last line prints the folder you're in. Use it in place of <code>/path/to/bluekit</code> on this page.</p>
          </Step>
        )}
        <Step title="Run the set-up command">
          <p>Do this in your own project's folder, the one with <code>package.json</code>.{ON_NPM && <> You need <a href="https://nodejs.org">Node.js</a> 22.6 or newer.</>}</p>
          <Code tabs={[{ name: "Terminal", code: INIT }]} />
          <p>It asks which agents you use and whether BlueKit is for this project or all your projects.</p>
        </Step>
        <Step title="Read the change, then say yes">
          <p>You see each file and what will be added. Nothing is written until you type <code>y</code>. Your other servers, settings and comments stay as they are.</p>
        </Step>
        <Step title="Open your agent again">
          <p>Agents read these settings when they start. Then <a href="#test-it">test it</a>.</p>
        </Step>
      </Steps>

      <h2 id="your-agent">Steps for your agent</h2>
      <Tabs label="Coding agent" className="agents" tabs={[
        { id: "claude", label: "Claude Code", content: (
          <Agent client="claude" name={claude.project.file} code={file(claude.project)}
            own={{ about: <>This keeps BlueKit to yourself, in this project. Add <code>--scope project</code> before the <code>--</code> to share it with your team, or <code>--scope user</code> for all your projects.</>, code: `claude mcp add bluekit -- ${RUN_MCP}` }}
            yours={<>Add this to <code>.mcp.json</code> in your project's main folder. For all your projects, add it to <code>~/.claude.json</code> instead.</>}
            works={<p>Start <code>claude</code> in your project and approve bluekit when it asks. Then type <code>/mcp</code>. bluekit shows as connected. You can also run <code>claude mcp list</code> in the terminal. The line for bluekit ends with <strong>✔ Connected</strong>.</p>}
            trouble={[
              ["It says “Pending approval”", <>Start <code>claude</code> in the project and approve it. If you said no before, run <code>claude mcp reset-project-choices</code> first.</>],
              ["It says “Failed to connect” the first time", ON_NPM ? <>npx may still be downloading BlueKit. Wait a moment and check again. To give it longer, start with <code>MCP_TIMEOUT=60000 claude</code>.</> : <>Check that the path to the BlueKit folder is right, and that you ran <code>npm install</code> there.</>],
              ["It starts an older BlueKit", <>You may have a private entry for this project, which Claude Code uses first. Run <code>claude mcp remove bluekit --scope local</code>.</>],
            ]} />
        ) },
        { id: "cursor", label: "Cursor", content: (
          <Agent client="cursor" name={cursor.project.file} code={file(cursor.project)}
            yours={<>Add this to <code>.cursor/mcp.json</code> in your project. For all your projects, use <code>~/.cursor/mcp.json</code>. If both have bluekit, the project's one is used.</>}
            note={<>Cursor's guides are now part of Grok Build's. Grok Build reads the same file, so these steps suit both.</>}
            works={<p>Restart it, then open <strong>Customize</strong> in the sidebar and choose <strong>MCPs</strong>. bluekit is on, and its tools are in the tools list at the top of the chat. It asks before it runs a tool, unless you've changed that.</p>}
            trouble={[
              ["bluekit isn't in the list", <>Restart Cursor, and check that you opened the folder that has <code>.cursor</code> in it.</>],
              ["It's there but not connected", <>Open the Output panel (<code>Cmd+Shift+U</code>, or <code>Ctrl+Shift+U</code> on Windows and Linux) and choose <strong>MCP Logs</strong>. Then turn bluekit off and on again.</>],
            ]} />
        ) },
        { id: "codex", label: "Codex", content: (
          <Agent client="codex" name={codex.project.file} code={file(codex.project)}
            own={{ about: "This adds BlueKit for all your projects.", code: `codex mcp add bluekit -- ${RUN_MCP}` }}
            yours={<>Add this to <code>.codex/config.toml</code> in your project. For all your projects, use <code>~/.codex/config.toml</code>.</>}
            note={<>Codex normally waits 10 seconds for a server to start. The last line gives the first start more time.</>}
            works={<p>Start <code>codex</code> in your project and type <code>/mcp</code>. bluekit is in the list with its tools. <code>codex mcp list</code> shows it as enabled, but doesn't start it.</p>}
            trouble={[
              ["bluekit isn't in the list", <>Codex skips a project's settings until you trust the project. Start <code>codex</code> there and trust it when it asks.</>],
              ["It times out", <>Set <code>startup_timeout_sec</code> to a higher number, such as 120, and start Codex again.</>],
            ]} />
        ) },
        { id: "vscode", label: "VS Code", content: (
          <Agent client="vscode" name={vscode.project.file} code={file(vscode.project)}
            yours={<>GitHub Copilot, in VS Code and in the terminal, reads <code>.mcp.json</code> in your project's main folder. Claude Code uses the same file, so one entry does for both.</>}
            note={<>For all your projects, the file is <code>~/.copilot/mcp-config.json</code>, and an entry there also needs <code>"type": "local"</code> and <code>"tools": ["*"]</code>. The command with <code>--scope user</code> does that for you. If BlueKit is already in an older <code>.vscode/mcp.json</code>, the command updates it there.</>}
            works={<p>In VS Code, open the Command Palette and run <strong>MCP: List Servers</strong>. bluekit is in the list, and Copilot can use its tools in chat. In Copilot CLI, type <code>/mcp</code>.</p>}
            trouble={[
              ["bluekit isn't in the list", <>Copilot skips a project's servers until you trust the folder. Open the folder again and trust it.</>],
              ["It doesn't start", <>In <strong>MCP: List Servers</strong>, choose bluekit and show its output. It says what went wrong.</>],
            ]} />
        ) },
        { id: "other", label: "Other agents", content: (
          <Agent name="JSON" code={file({ format: "json", key: "mcpServers", extra: { type: "stdio" } })}
            yours="Any agent that can start a local MCP server can use BlueKit. Most use settings like these. Your agent's guide says which file they go in."
            note={<>If your agent has a form instead, choose <strong>stdio</strong> as the type, <code>{command}</code> as the command and <code>{args.join(" ")}</code> as the arguments.</>}
            works={<p>bluekit is in your agent's list of MCP servers, with 25 tools.</p>}
            trouble={[["Your agent only takes a web address", <>BlueKit runs on your computer, so it has no web address to connect to. Agents that only run in a browser can't use it, but you can still <Link href="/docs/install#with-shadcn">add components with shadcn</Link>.</>]]} />
        ) },
      ]} />

      <h2 id="test-it">Test it</h2>
      <p>Ask your agent:</p>
      <Ask>Use BlueKit to list available button components.</Ask>
      <p>It should use the tool <code>search_components</code> and name seven buttons, including Solid button, Outline button and Key button. If it lists buttons without using that tool, it's guessing.</p>
      <p>Your agent decides for itself when to use a tool, so say “BlueKit” when you want to be sure. To make it a habit, <Link href="/design#always-on">add a few lines to your agent's instructions</Link>.</p>
      <p>Next, you can <Link href="/docs/connect">make visual edits in your own app</Link>, or <Link href="/design">ask for design advice</Link>.</p>

      <h2 id="options">Command options</h2>
      <dl className="props">
        {([
          ["--client claude", <>Choose the agent without being asked: <code>claude</code>, <code>cursor</code>, <code>codex</code>, <code>vscode</code> or <code>other</code>. For several, use commas.</>],
          ["--scope user", "Set it up for all your projects. This changes files outside the project, so BlueKit only does it when you ask."],
          ["--dry-run", "Show what would change, and change nothing."],
          ["--yes", "Write without asking. For scripts."],
          ["--folder apps/web", "Use this folder. In a repository with several apps, BlueKit normally uses the repository's main folder."],
        ] as const).map(([name, what]) => <div key={name}><dt><code>{name}</code></dt><dd><p>{what}</p></dd></div>)}
      </dl>
      <p>You can run the command again at any time. If BlueKit is already there, nothing changes. If an older entry is there, BlueKit updates it and keeps settings you added.</p>

      <h2 id="your-system">Mac, Windows and Linux</h2>
      <dl className="notes">
        <div><dt>Mac and Linux</dt><dd>Apps you open from the Dock or a menu may not find Node.js if you installed it with nvm. If so, replace <code>{command}</code> in the settings with the full path that <code>which {command}</code> prints.</dd></div>
        <div><dt>Windows</dt><dd><code>~</code> on this page means your user folder, such as <code>C:\Users\You</code>. {ON_NPM && <>If an agent can't start <code>npx</code>, change the command to <code>cmd</code> and put <code>"/c", "npx"</code> first in <code>args</code>. BlueKit recognises that and leaves it alone.</>}</dd></div>
        <div><dt>WSL, containers and remote computers</dt><dd>Run the command in the same place as your agent. If the agent runs in WSL, use the WSL terminal and have Node.js there.</dd></div>
      </dl>

      <h2 id="update-remove">Update or remove it</h2>
      <p>{ON_NPM ? "npx looks for the newest BlueKit when your agent starts, so there's usually nothing to update." : <>To update, run <code>git pull</code> and <code>npm install</code> in the BlueKit folder, then start your agent again.</>}</p>
      <p>To remove it, delete the bluekit entry from the file it was added to. Claude Code and Codex also have a command:</p>
      <Code tabs={[{ name: "Claude Code", code: "claude mcp remove bluekit" }, { name: "Codex, all projects", code: "codex mcp remove bluekit" }]} />

      <h2 id="agent-help">If something goes wrong</h2>
      <p>Run this in your project. It checks BlueKit and your agent's settings, and says how to fix what's wrong. <Link href="/docs/troubleshooting">Troubleshooting</Link> has more help.</p>
      <Code tabs={[{ name: "Terminal", code: `${ON_NPM ? `npx ${PACKAGE}` : RUN_MCP} doctor` }]} />
      <dl className="notes">
        <div><dt>It says it needs a newer Node.js</dt><dd>Check yours with <code>node -v</code>. BlueKit needs 22.6 or newer.</dd></div>
        <div><dt>The set-up command says a file isn't valid</dt><dd>BlueKit won't change a file it can't read. It tells you the line. Fix it, then run the command again.</dd></div>
        <div><dt>It says there's a different server called bluekit</dt><dd>That entry starts something else, so BlueKit leaves it alone. Rename or remove it, then run the command again.</dd></div>
        <div><dt>It's connected, but the agent doesn't use it</dt><dd>Say “Use BlueKit to…” and check that its tools are turned on. Too many servers at once can also make agents overlook some.</dd></div>
        <div><dt>It says port 4747 is taken</dt><dd>That only affects the visual editor. <Link href="/docs/connect#connect-help">Choose another port</Link>.</dd></div>
        <div><dt>Something else</dt><dd><a href={`${REPO}/issues`}>Tell us on GitHub</a>, with your agent's name and what it said.</dd></div>
      </dl>
    </Docs>
  );
}

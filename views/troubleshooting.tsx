import { Code } from "../components/code";
import { PACKAGE, REPO } from "../components/config";
import { QuietLink as Link } from "../components/link";
import { Ask, Docs, Step, Steps } from "./docs";

const DOCTOR = `npx ${PACKAGE} doctor`;
const EXAMPLE = `BlueKit Doctor

Environment
✓ Node.js version compatible
✓ Next.js, App Router detected

MCP Integration
✓ Claude Code configured
✓ MCP server initialised
? Agent connection can't be checked from here
  Start your agent and type /mcp.

Visual Editor
✓ Editor integration detected
! Editor service is not running
  Start your coding agent in this project.

Summary
5 passed
1 warning
0 errors`;

const Terminal = ({ code, name = "Terminal" }: { code: string; name?: string }) => <Code tabs={[{ name, code }]} />;

export function Troubleshooting() {
  return (
    <Docs here="/docs/troubleshooting" title="Troubleshooting" lead="Run BlueKit Doctor first. It checks your set-up and tells you what to do about anything that's wrong."
      sections={[["doctor", "Run BlueKit Doctor"], ["results", "What the results mean"], ["repair", "Let it repair things"], ["not-connecting", "BlueKit isn't connecting"], ["no-editor", "The visual editor isn't there"], ["port", "The port is taken"], ["node", "Node.js is too old"], ["claude-code", "Claude Code"], ["cursor", "Cursor"], ["codex", "Codex"], ["reset", "Reset your settings"], ["reinstall", "Install it again"], ["remove", "Remove BlueKit"]]}>
      <h2 id="doctor">Run BlueKit Doctor</h2>
      <p>In a terminal, go to your app's folder and run:</p>
      <Terminal code={DOCTOR} />
      <p>It takes a few seconds. It looks at Node.js, your project, your coding agents, the BlueKit server and the visual editor. It changes nothing, and it sends nothing anywhere.</p>
      <Terminal name="What you see, shortened" code={EXAMPLE} />
      <dl className="props">
        {([
          ["--fix", "Shows the repairs BlueKit can make. Each one needs your yes."],
          ["--verbose", "Shows the details of every check, including the ones that passed."],
          ["--json", "Prints the result for scripts. The exit code is 0 if everything needed works, 1 if something doesn't, and 2 if the check itself couldn't finish. Warnings alone give 0."],
          ["--folder apps/web", "Checks this folder. Use it in a repository with several apps."],
        ] as const).map(([name, what]) => <div key={name}><dt><code>{name}</code></dt><dd><p>{what}</p></dd></div>)}
      </dl>

      <h2 id="results">What the results mean</h2>
      <dl className="props">
        {([
          ["✓ Pass", "It works, or it's set up correctly."],
          ["! Warning", "BlueKit still works, but something could go wrong or is switched off."],
          ["✗ Fail", "Something you need doesn't work. The lines below it say how to fix it."],
          ["? Unverified", "It can't be checked from the terminal, so it isn't a yes or a no."],
          ["- Not applicable", "It doesn't matter for this project, such as an agent you don't use here. Most of these only show with --verbose."],
        ] as const).map(([name, what]) => <div key={name}><dt>{name}</dt><dd><p>{what}</p></dd></div>)}
      </dl>
      <p>Three words are easy to mix up:</p>
      <dl className="notes">
        <div><dt>Configured</dt><dd>Your agent's settings say how to start BlueKit.</dd></div>
        <div><dt>Running</dt><dd>BlueKit has started and answers.</dd></div>
        <div><dt>Connected</dt><dd>Your agent is talking to BlueKit. Only your agent knows this for certain, so check there too.</dd></div>
      </dl>
      <p>Where there are no colours, such as in a log file, the signs are written as words.</p>

      <h2 id="repair">Let it repair things</h2>
      <Terminal code={`${DOCTOR} --fix`} />
      <p>For each problem it can repair, you see what's wrong, what would change and in which file. Type <code>y</code> to make that change or <code>n</code> to skip it. Then it checks everything again.</p>
      <p>It can connect an agent, update an old or broken BlueKit entry, remove extra copies, and add the visual editor to Next.js, Vite and React Router apps. It never touches your other settings, closes programs or updates packages.</p>

      <h2 id="not-connecting">BlueKit isn't connecting</h2>
      <Steps>
        <Step title="Check the set-up">
          <Terminal code={DOCTOR} />
          <p>If anything under <strong>MCP Integration</strong> fails, fix that first.</p>
        </Step>
        <Step title="Start your agent again">
          <p>Quit it completely, then open it in your project's folder. Agents only read their settings when they start.</p>
        </Step>
        <Step title="Approve it">
          <p>Your agent may ask before it uses a new server or trusts a folder. Say yes to bluekit.</p>
        </Step>
        <Step title="Ask it to use BlueKit">
          <Ask>Use BlueKit to list available button components.</Ask>
          <p>The first start downloads BlueKit, so it can take a minute. If it fails once, try again.</p>
        </Step>
      </Steps>

      <h2 id="no-editor">The visual editor isn't there</h2>
      <p>The <strong>BlueKit</strong> button should be at the bottom right of your app. If it isn't, go through these in order:</p>
      <ul>
        <li><strong>Your agent is closed.</strong> It runs the editor. Open it in your project, then reload your app.</li>
        <li><strong>The editor isn't in your app yet.</strong> Ask your agent “Set up BlueKit in this project”, or <Link href="/docs/connect#set-it-up">add it yourself</Link>.</li>
        <li><strong>You're looking at the live site.</strong> The editor only loads while you're developing, such as with <code>npm run dev</code>.</li>
        <li><strong>The ports don't match.</strong> If you changed <code>BLUEKIT_PORT</code>, change the script's address in your app too.</li>
        <li><strong>A security policy blocks it.</strong> If your app sets a Content-Security-Policy, allow <code>http://localhost:4747</code> in <code>script-src</code> and <code>connect-src</code> while you're developing.</li>
      </ul>
      <p><strong>Phone apps:</strong> BlueKit doesn't work in React Native or Expo screens. In a project with a phone app and a website, the doctor checks the website instead.</p>
      <p>If the doctor says the editor <strong>would load on your live site</strong>, nothing limits it to development. <Link href="/docs/connect#set-it-up">Copy the code for your framework</Link>, which has the right condition.</p>

      <h2 id="port">The port is taken</h2>
      <p>The visual editor uses port 4747. If another program has it, only the editor stops working. To see what it is:</p>
      <Code tabs={[{ name: "Mac and Linux", code: "lsof -i :4747" }, { name: "Windows", code: "netstat -ano | findstr :4747" }]} />
      <p>Close that program if you don't need it. BlueKit never closes it for you. Or use another port, in both of these places:</p>
      <ol>
        <li>Where your agent starts BlueKit, set <code>BLUEKIT_PORT</code>.</li>
        <li>In your app, change <code>4747</code> in the script's address to the same number.</li>
      </ol>
      <Terminal name=".mcp.json" code={`{\n  "mcpServers": {\n    "bluekit": {\n      "type": "stdio",\n      "command": "npx",\n      "args": ["-y", "${PACKAGE}"],\n      "env": { "BLUEKIT_PORT": "4800" }\n    }\n  }\n}`} />

      <h2 id="node">Node.js is too old</h2>
      <p>BlueKit needs version 22.6 or newer. Check yours:</p>
      <Terminal code="node -v" />
      <p>Get a newer one from <a href="https://nodejs.org">nodejs.org</a>, open a new terminal and check again. If the terminal shows the new version but your agent still fails, the agent is finding an older one. Start the agent from that terminal, or put the full path that <code>which npx</code> prints in its settings instead of <code>npx</code>.</p>

      <h2 id="claude-code">Claude Code</h2>
      <dl className="notes">
        <div><dt>It says “Pending approval”</dt><dd>Start <code>claude</code> in your project and choose <strong>Use this MCP server</strong>. If you said no before, run <code>claude mcp reset-project-choices</code> first.</dd></div>
        <div><dt>It uses an old BlueKit</dt><dd>You may have a private entry for this project, which Claude Code uses first. Run <code>claude mcp remove bluekit --scope local</code>.</dd></div>
        <div><dt>It says “Failed to connect” the first time</dt><dd>BlueKit may still be downloading. Give it longer with <code>MCP_TIMEOUT=60000 claude</code>.</dd></div>
        <div><dt>You opened the Claude desktop app</dt><dd>These settings are for Claude Code. Type <code>claude</code> in a terminal.</dd></div>
      </dl>

      <h2 id="cursor">Cursor</h2>
      <dl className="notes">
        <div><dt>bluekit isn't in the list</dt><dd>Open the folder that has <code>.cursor</code> in it, not a folder inside it or above it. Then restart Cursor.</dd></div>
        <div><dt>It's there but off, or has an error</dt><dd>Open <strong>Customize</strong>, then <strong>MCPs</strong>, and turn it on. For the reason, open the Output panel and choose <strong>MCP Logs</strong>.</dd></div>
      </dl>

      <h2 id="codex">Codex</h2>
      <dl className="notes">
        <div><dt>bluekit isn't in the list</dt><dd>Codex skips a project's settings until you trust the project. Start <code>codex</code> there and trust it when it asks.</dd></div>
        <div><dt>It times out</dt><dd>In <code>.codex/config.toml</code>, set <code>startup_timeout_sec</code> under <code>[mcp_servers.bluekit]</code> to a higher number, such as 120.</dd></div>
        <div><dt>The file isn't valid</dt><dd>One mistake in <code>config.toml</code> stops Codex from reading all of it. The doctor tells you the line.</dd></div>
      </dl>

      <h2 id="reset">Reset your settings</h2>
      <p>This replaces BlueKit's own entry and leaves the rest of the file alone.</p>
      <Steps>
        <Step title="Delete BlueKit's entry"><p>Open the file, such as <code>.mcp.json</code>, and delete only the part called <code>bluekit</code>. Don't delete the whole file, because it may hold your other servers.</p></Step>
        <Step title="Set it up again"><Terminal code={`npx ${PACKAGE} init`} /></Step>
        <Step title="Check it"><Terminal code={DOCTOR} /></Step>
      </Steps>

      <h2 id="reinstall">Install it again</h2>
      <p>npx keeps its own copy of BlueKit. To get a fresh one, ask for the newest version:</p>
      <Terminal code={`npx ${PACKAGE}@latest doctor`} />
      <p>If BlueKit is in your <code>package.json</code>, install it there again:</p>
      <Terminal code={`npm install --save-dev ${PACKAGE}@latest`} />

      <h2 id="remove">Remove BlueKit</h2>
      <Steps>
        <Step title="Disconnect your agent">
          <p>Delete the <code>bluekit</code> entry from your agent's settings. Claude Code and Codex also have a command:</p>
          <Code tabs={[{ name: "Claude Code", code: "claude mcp remove bluekit" }, { name: "Codex, all projects", code: "codex mcp remove bluekit" }]} />
        </Step>
        <Step title="Take out the visual editor"><p>Search your project for <code>bluekit.js</code> and delete the script that loads it.</p></Step>
        <Step title="Remove the package, if you installed it">
          <Terminal code={`npm uninstall ${PACKAGE}`} />
        </Step>
      </Steps>
      <p>Components you've added are your own files, so they keep working. Delete <code>components/bluekit</code> only if nothing uses it.</p>
      <p>Still stuck? <a href={`${REPO}/issues`}>Tell us on GitHub</a> and add what <code>{DOCTOR} --verbose</code> prints. It hides keys and your user name, but read it before you post it.</p>
    </Docs>
  );
}

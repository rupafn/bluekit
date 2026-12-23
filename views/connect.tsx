import { Code } from "../components/code";
import { Ask, Docs, Step, Steps } from "./docs";
import { ON_NPM, PACKAGE, PANEL_URL, REPO, RUN_MCP } from "../components/config";

const [command, ...args] = RUN_MCP.split(" ");
const json = JSON.stringify({ mcpServers: { bluekit: { command, args } } }, null, 2);

export function Connect() {
  return (
    <Docs here="/docs/connect" title="Change your running app" lead="Connect BlueKit to your coding agent. You can then click things in your own app, change them in a side panel, and have your agent update the code."
      sections={[["set-it-up", "Set it up"], ["make-a-change", "Make a change"], ["agent-tools", "What your agent can do"], ["where-it-works", "Where it works"], ["connect-help", "If something goes wrong"]]}>
      <h2 id="set-it-up">Set it up</h2>
      <Steps>
        {!ON_NPM && (
        <Step title="Get BlueKit">
          <p>BlueKit runs on your own computer. Download it once and install it. You need Node.js 22.6 or newer.</p>
          <Code tabs={[{ name: "Terminal", code: `git clone ${REPO}.git bluekit\ncd bluekit\nnpm install\npwd` }]} />
          <p>The last line prints the folder you're in. Use it in place of <code>/path/to/bluekit</code> in the next step.</p>
        </Step>
        )}
        <Step title="Connect your agent">
          {ON_NPM ? (
            <>
              <p>In your own project's folder, run this. It finds the agent you use and adds BlueKit to its settings for this project. You need Node.js 22.6 or newer.</p>
              <Code tabs={[{ name: "Terminal", code: `npx ${PACKAGE} init` }]} />
              <p>It knows Claude Code, Codex, Cursor and VS Code. You can also connect one yourself:</p>
            </>
          ) : <p>Go to your own project's folder first, then run the command for your agent.</p>}
          <Code tabs={[
          { name: "Claude Code", code: `claude mcp add bluekit -- ${RUN_MCP}` },
          { name: "Codex", code: `codex mcp add bluekit -- ${RUN_MCP}` },
          { name: "Other agents", code: json },
        ]} />
          <p>Any agent that supports MCP can use it. For Grok Build and others, add the same command wherever that agent keeps its MCP servers.</p>
        </Step>
        <Step title="Add the panel to your app">
        <p>Start your agent in your project and ask:</p>
        <Ask>Set up BlueKit in this project.</Ask>
        <p>Or add it yourself. It only loads while you're developing.</p>
        <Code tabs={[
          { name: "Next.js", code: `// app/layout.tsx, inside <body>\n{process.env.NODE_ENV === "development" && (\n  <script src="${PANEL_URL}" async />\n)}` },
          { name: "Vite", code: `// src/main.tsx\nif (import.meta.env.DEV) {\n  const script = document.createElement("script");\n  script.src = "${PANEL_URL}";\n  document.head.append(script);\n}` },
          { name: "React Router", code: `// app/root.tsx, inside <body>\n{import.meta.env.DEV && <script src="${PANEL_URL}" async />}` },
        ]} />

        </Step>
      </Steps>

      <h2 id="make-a-change">Make a change</h2>
      <Steps>
        <Step title="Pick something"><p>Open your app in the browser and choose <strong>BlueKit</strong> at the bottom right. Then click the button, alert or anything else you want to change.</p></Step>
        <Step title="Change it"><p><strong>Replace</strong> swaps it for a BlueKit component. <strong>Adjust</strong> changes the size, colour, corners or text of what's there. Nothing is saved yet.</p></Step>
        <Step title="Send it">
          <p>Choose <strong>Send to agent</strong>, then tell your agent:</p>
          <Ask>Apply my BlueKit changes.</Ask>
          <p>The panel says <strong>Done</strong> when the code is updated. To skip this message each time, say “watch BlueKit” once.</p>
        </Step>
      </Steps>

        <h2 id="agent-tools">What your agent can do</h2>
        <dl className="props">
          {[
            ["get_changes", "Gets what you picked, with the finished files to add."],
            ["finish_change", "Tells the panel the code is updated."],
            ["search_components", "Finds a component by name or by what it's for."],
            ["get_component", "Gets a component's files, with styles you ask for."],
            ["get_guidelines", "Gets the BlueKit skills, the design rules for building pages."],
            ["get_design_guidelines", "Finds the design principles that fit a page, with sources."],
            ["recommend_components", "Suggests components for a page, and says what BlueKit doesn't have."],
            ["get_design_direction", "Works out how a page should look and feel before it's built."],
            ["recommend_motion", "Decides whether a page needs animation, and which. It can say none."],
            ["search_motion", "Finds an animation by what you want to happen."],
            ["get_motion_component", "Gets an animation's files, with the settings you ask for."],
            ["audit_ui", "Checks React code for accessibility, usability and consistency."],
            ["suggest_ui_improvements", "Makes a short plan to improve a page without redesigning it."],
            ["analyze_project_structure", "Learns how your project is organised."],
            ["detect_structure_issues", "Finds circles, copies and misplaced files."],
            ["suggest_restructuring", "Plans the smallest useful tidy-up. It can be nothing."],
            ["preview_restructuring", "Shows you the plan to approve, all or in part."],
            ["validate_restructuring", "Checks the project after the approved moves."],
            ["get_setup", "Gets the steps for adding the panel."],
          ].map(([name, what]) => <div key={name}><dt><code>{name}</code></dt><dd><p>{what}</p></dd></div>)}
        </dl>

        <h2 id="where-it-works">Where it works</h2>
        <p>BlueKit works with React apps that run in a browser, including Next.js, Vite, React Router and Astro. Your project can use TypeScript or plain JavaScript, and your agent gets the files that match. The components use HTML and CSS, so they don't work in React Native screens.</p>

      <h2 id="connect-help">If something goes wrong</h2>
      <dl className="notes">
        <div><dt>There's no BlueKit button in your app</dt><dd>Check that your agent is running, then reload the page. In Claude Code, type <code>/mcp</code> to see if bluekit is connected.</dd></div>
        <div><dt>The panel says BlueKit isn't running</dt><dd>Your agent starts it, so open your agent again in your project.</dd></div>
        <div><dt>It says the port is taken</dt><dd>Something else uses port 4747. Set <code>BLUEKIT_PORT</code> to another number, and change it in the script address too.</dd></div>
      </dl>
    </Docs>
  );
}

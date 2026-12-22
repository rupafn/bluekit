import { Code } from "../components/code";
import { PANEL_URL, RUN_MCP } from "../components/config";
import { Shell } from "../components/shell";

const [command, ...args] = RUN_MCP.split(" ");
const json = JSON.stringify({ mcpServers: { uiwise: { command, args } } }, null, 2);

export function Connect() {
  return (
    <Shell>
      <div className="guide">
        <h1>Connect your agent</h1>
        <p className="lead">UIWise runs on your computer. Your agent starts it, and the panel in your app talks to it.</p>

        <h2>Add the MCP server</h2>
        <Code tabs={[
          { name: "Claude Code", code: `claude mcp add uiwise -- ${RUN_MCP}` },
          { name: "Codex", code: `codex mcp add uiwise -- ${RUN_MCP}` },
          { name: "Other agents", code: json },
        ]} />
        <p>Any agent that supports MCP can use it. For Grok Build and others, add the same command wherever that agent keeps its MCP servers.</p>

        <h2>Add the panel to your app</h2>
        <p>Ask your agent to “set up UIWise”, or add this yourself. It only loads while you're developing.</p>
        <Code tabs={[
          { name: "Next.js", code: `// app/layout.tsx, inside <body>\n{process.env.NODE_ENV === "development" && (\n  <script src="${PANEL_URL}" async />\n)}` },
          { name: "Vite", code: `// src/main.tsx\nif (import.meta.env.DEV) {\n  const script = document.createElement("script");\n  script.src = "${PANEL_URL}";\n  document.head.append(script);\n}` },
          { name: "React Router", code: `// app/root.tsx, inside <body>\n{import.meta.env.DEV && <script src="${PANEL_URL}" async />}` },
        ]} />

        <h2>Make a change</h2>
        <ol>
          <li>Open your app and choose UIWise at the bottom right.</li>
          <li>Click an element, then replace or adjust it. Choose Send to agent.</li>
          <li>Tell your agent “apply my UIWise changes”. To skip this step each time, say “watch UIWise” once.</li>
        </ol>

        <h2>What your agent can do</h2>
        <dl className="props">
          {[
            ["get_changes", "Gets what you picked, with the finished files to add."],
            ["finish_change", "Tells the panel the code is updated."],
            ["search_components", "Finds a component by name or by what it's for."],
            ["get_component", "Gets a component's files, with styles you ask for."],
            ["get_guidelines", "Gets design rules that keep pages from looking generated."],
            ["get_setup", "Gets the steps for adding the panel."],
          ].map(([name, what]) => <div key={name}><dt><code>{name}</code></dt><dd><p>{what}</p></dd></div>)}
        </dl>

        <h2>Where it works</h2>
        <p>UIWise works with React apps that run in a browser, including Next.js, Vite, React Router and Astro. Your project can use TypeScript or plain JavaScript, and your agent gets the files that match. The components use HTML and CSS, so they don't work in React Native screens.</p>
      </div>
    </Shell>
  );
}

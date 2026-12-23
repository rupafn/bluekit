import { Code } from "../components/code";
import { Ask, Docs, Step, Steps } from "./docs";
import { PACKAGE, PANEL_URL } from "../components/config";
import { QuietLink as Link } from "../components/link";

export function Connect() {
  return (
    <Docs here="/docs/connect" title="Make visual edits" lead="Click something in your own app, change it in a side panel, and have your agent update the code."
      sections={[["set-it-up", "Set it up"], ["make-a-change", "Make an edit"], ["agent-tools", "What your agent can do"], ["where-it-works", "Where it works"], ["connect-help", "If something goes wrong"]]}>
      <h2 id="set-it-up">Set it up</h2>
      <p>You do this once for each project.</p>
      <Steps>
        <Step title="Connect your agent">
          <p>If you haven't yet, <Link href="/docs/agents">connect BlueKit to Claude Code, Cursor, Codex or VS Code</Link>. One command does it.</p>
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
        <Step title="Open your app in the browser">
          <p>Start your app the way you usually do, such as <code>npm run dev</code>, in a second terminal window. Keep your agent open in the first, because it runs the panel. Then open the app, or reload it. There's a <strong>BlueKit</strong> button at the bottom right.</p>
        </Step>
      </Steps>

      <h2 id="make-a-change">Make an edit</h2>
      <Steps>
        <Step title="Ask your agent to watch">
          <p>Say this once each time you start your agent:</p>
          <Ask>Watch BlueKit.</Ask>
          <p>It then waits for your changes, so choosing <strong>Send to agent</strong> is all you have to do. The panel says when your agent is watching.</p>
        </Step>
        <Step title="Pick something"><p>Choose <strong>BlueKit</strong> at the bottom right of your app. Then click the button, alert or anything else you want to change.</p></Step>
        <Step title="Change it"><p><strong>Replace</strong> swaps it for a BlueKit component. <strong>Adjust</strong> changes the size, colour, corners or text of what's there. You see it on the page, but your code stays the same for now.</p></Step>
        <Step title="Send it">
          <p>Choose <strong>Send to agent</strong>. Your agent changes the code, and the panel says <strong>Done</strong>. If your agent asks to edit a file, allow it.</p>
        </Step>
      </Steps>
      <p>While it watches, your agent is busy, and each wait uses a little of your plan. It stops after about ten quiet minutes, or when you press <code>Esc</code> or ask it to stop. Changes you send after that stay in the panel until you say it again.</p>
      <p>If you'd rather send several changes and apply them together, don't ask it to watch. Send them all, then say:</p>
      <Ask>Apply my BlueKit changes.</Ask>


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
            ["get_motion_component", "Gets the files of an animation or a Bloom component, with the settings you ask for."],
            ["recommend_bloom", "Plans a page with Bloom: the aesthetic, its colours, the components, and what to leave out."],
            ["search_bloom", "Finds a Bloom component by words, aesthetic or what starts it."],
            ["get_bloom_aesthetic", "Gets one of Bloom's eight aesthetics, as rules and CSS variables."],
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
      <p>Run <code>npx {PACKAGE} doctor</code> in your project, or see <Link href="/docs/troubleshooting#no-editor">what to do if the editor isn't there</Link>.</p>
      <dl className="notes">
        <div><dt>A change stays on “Waiting”</dt><dd>Your agent isn't watching. Say “Watch BlueKit” and it picks up what's waiting.</dd></div>
        <div><dt>There's no BlueKit button in your app</dt><dd>Check that your agent is running, then reload the page. If it still isn't there, <Link href="/docs/agents#agent-help">check the connection</Link>.</dd></div>
        <div><dt>The panel says BlueKit isn't running</dt><dd>Your agent starts it, so open your agent again in your project.</dd></div>
        <div><dt>It says the port is taken</dt><dd>Something else uses port 4747. Set <code>BLUEKIT_PORT</code> to another number, and change it in the script address too.</dd></div>
      </dl>
    </Docs>
  );
}

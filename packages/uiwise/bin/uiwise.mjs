#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { ensureBridge } from "../src/bridge.mjs";
import { brief, filesFor } from "../src/brief.mjs";
import { components, kinds } from "../src/catalog.mjs";

const port = Number(process.env.UIWISE_PORT) || 4747;
const text = (value) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] });
const failed = (error) => ({ ...text(error.message), isError: true });

if (process.argv[2] === "bridge") {
  const server = await ensureBridge(port);
  console.log(server ? `UIWise is running at http://localhost:${port}` : "UIWise is already running.");
} else {
  const ask = async (path, body = {}) => {
    await ensureBridge(port);
    const response = await fetch(`http://127.0.0.1:${port}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data;
  };
  const tag = `<script src="http://localhost:${port}/uiwise.js" async></script>`;

  const mcp = new McpServer(
    { name: "uiwise", version: "0.1.0" },
    { instructions: "UIWise lets a person pick elements in their running app and swap or restyle them. When they say to apply their UIWise changes, call get_changes, edit the source for each one, then call finish_change. When they say to watch UIWise, call get_changes with wait_seconds 50 and keep calling it after each round until they stop you." },
  );

  mcp.registerTool("get_changes", {
    title: "Get changes",
    description: "Get the changes the person made in the UIWise panel, with the component files to add. Set wait_seconds to wait for the next one.",
    inputSchema: { wait_seconds: z.number().min(0).max(50).default(0) },
  }, async ({ wait_seconds }) => {
    try {
      const { changes } = await ask("/agent/take", { wait: wait_seconds });
      if (!changes.length) return text(wait_seconds ? "No changes yet. Call get_changes again to keep watching." : "No changes are waiting. Ask the person to pick something in the UIWise panel and choose Send to agent.");
      return text(`${changes.map(brief).join("\n\n==========\n\n")}\n\nAfter each change, call finish_change with its number.`);
    } catch (error) { return failed(error); }
  });

  mcp.registerTool("finish_change", {
    title: "Finish a change",
    description: "Tell the UIWise panel that a change is in the code, or that it couldn't be made.",
    inputSchema: { id: z.number().int(), summary: z.string().describe("One short sentence, naming the file."), done: z.boolean().default(true) },
  }, async (input) => { try { await ask("/agent/finish", input); return text("Noted."); } catch (error) { return failed(error); } });

  mcp.registerTool("search_components", {
    title: "Search components",
    description: "Find UIWise components by kind or by words.",
    inputSchema: { query: z.string().default(""), kind: z.enum(Object.keys(kinds)).optional() },
    annotations: { readOnlyHint: true },
  }, async ({ query, kind }) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return text(components
      .filter((c) => (!kind || c.kind === kind) && words.every((w) => `${c.name} ${c.kind} ${c.note}`.toLowerCase().includes(w)))
      .map(({ id, name, kind: k, note }) => ({ id, name, kind: k, note })));
  });

  mcp.registerTool("get_component", {
    title: "Get a component",
    description: "Get a component's files, with your own styles in place. Example styles: { \"background-color\": \"#0A014F\", \"border-radius\": \"12px\" }",
    inputSchema: { id: z.string(), styles: z.record(z.string(), z.string()).default({}) },
    annotations: { readOnlyHint: true },
  }, async ({ id, styles }) => { try { return text(filesFor(id, styles).map((f) => `--- ${f.path}\n${f.content}`).join("\n")); } catch (error) { return failed(error); } });

  mcp.registerTool("get_setup", {
    title: "Get setup",
    description: "How to add the UIWise panel to this project.",
    annotations: { readOnlyHint: true },
  }, async () => text(`Load this script only in development:\n\n${tag}\n\nNext.js (app/layout.tsx, inside <body>):\n{process.env.NODE_ENV === "development" && ${tag.replace("></script>", " />")}}\n\nVite (index.html, inside <body>): add the script tag, and make sure it isn't in the production build.\n\nPlain HTML with no build step (end of <body>), so that it never loads on the live site:\n<script>if (/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) document.head.append(Object.assign(document.createElement("script"), { src: "http://localhost:${port}/uiwise.js" }));</script>\n\nThen reload the app. The panel opens from the UIWise button at the bottom right.\n\nIt works with any React framework that runs in a browser: Next.js, Vite, React Router, Astro and others. It also works on plain HTML pages. The components use HTML and CSS, so don't add them to React Native screens.`));

  mcp.registerTool("get_guidelines", {
    title: "Get guidelines",
    description: "Design rules to follow when building or changing a screen.",
    annotations: { readOnlyHint: true },
  }, async () => text(readFileSync(new URL("../skill/SKILL.md", import.meta.url), "utf8")));

  await mcp.connect(new StdioServerTransport());
  try { await ask("/agent/hello"); } catch (error) { console.error(error.message); }
}

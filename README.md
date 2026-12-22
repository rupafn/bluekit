# BlueKit

Pick an element in your running React app, swap it for a BlueKit component or adjust it, and let your coding agent update the code.

```bash
npm install
npm run dev
```

The website opens at http://localhost:3000. You need Node 22.6 or newer. `npm install` also compiles the MCP server.

## Use it on one of your apps

1. Add the MCP server to your agent, with the real path to this folder:
   `claude mcp add bluekit -- node /path/to/bluekit/packages/bluekit/bin/bluekit.mjs`
   (`codex mcp add` takes the same form.)
2. In your app's project, tell your agent: "Set up BlueKit." It adds one script that only loads in development.
3. Start your app, choose BlueKit at the bottom right, pick something and choose **Send to agent**.
4. Tell your agent: "Apply my BlueKit changes." Or say "Watch BlueKit" once, and it keeps going.

It works with React apps in a browser, such as Next.js, Vite, React Router and Astro.

**You don't need TypeScript.** BlueKit is written in TypeScript, but every component also comes as plain JavaScript. If your project has no `tsconfig.json`, your agent gets `.jsx` files. The shadcn CLI does the same when `components.json` has `"tsx": false`.

The components are HTML and CSS, so they don't work in React Native screens.

## Teach your agent to design

The BlueKit skills in `skills/bluekit` are design rules your agent reads before it builds a page. Add them to any project:

```bash
npx skills add rupafn/bluekit
```

With the website running, `npx shadcn@latest add "http://localhost:3000/r/bluekit-skills.json"` does the same for Claude Code. The full guide is at http://localhost:3000/docs/skills.

## Where things are

| Path | What it is |
| --- | --- |
| `registry/components/<group>/<id>/` | One component: a `.tsx` and a `.css` file. The groups are `buttons`, `action_buttons`, `alerts`, `inputs`, `actions`, `forms`, `display`, `navigation` and `overlays` |
| `registry/general.ts` | The page text for the 50 general components, such as select, tabs and dialog |
| `registry/demos.tsx` | A live example and the code to copy for each general component |
| `registry/index.tsx` | The list of components, with sample words |
| `registry/kinds.ts` | The words on each component page |
| `views/`, `components/`, `app/` | The website |
| `packages/bluekit/src/cli.ts` | The MCP server |
| `packages/bluekit/src/bridge.ts` | Joins the panel in the browser to the agent |
| `packages/bluekit/src/panel.ts` | The panel that opens in your app |
| `packages/bluekit/bin/` | The compiled program. Made by `npm install`, not kept in Git |
| `skills/bluekit/` | The BlueKit skills: `SKILL.md`, and one file for each topic in `references/` |
| `views/docs.tsx`, `views/connect.tsx` | The docs pages |

## Add a component

To add a new style of button, action button, alert or input, make its folder in the right group, such as `registry/components/buttons/my-button/`, then add it to `registry/index.tsx`. `npm run library` passes it to the website, the install links, the MCP server and the panel.

To add a new general component, make its folder in `actions`, `forms`, `display`, `navigation` or `overlays`. Then add its text to `registry/general.ts` and an example to `registry/demos.tsx`. It gets its own page. The in-app panel can swap only buttons, action buttons, alerts and inputs. For the rest, ask your agent or use the install command.

For a new group, add it to `registry/kinds.ts` with its `folder`, and to `KindId` in `packages/bluekit/src/types.ts`.

Write the component in TypeScript. The JavaScript version is made for you.

In the CSS, keep one plain rule for the main class (`.bk-solid-button {`) with one `property: value;` per line. That is the rule people's edits go into. Put `data-label` on the element that holds the main words.

## Before you publish

- Put `packages/bluekit` on npm, then set `RUN_MCP` in `components/config.ts` to `npx -y bluekit`.
- `npm test` checks the types, the library and the bridge.

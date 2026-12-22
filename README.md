# UIWise

Pick an element in your running React app, swap it for a UIWise component or adjust it, and let your coding agent update the code.

```bash
npm install
npm run dev
```

The website opens at http://localhost:3000. You need Node 22.6 or newer. `npm install` also compiles the MCP server.

## Use it on one of your apps

1. Add the MCP server to your agent, with the real path to this folder:
   `claude mcp add uiwise -- node /path/to/uiwise/packages/uiwise/bin/uiwise.mjs`
   (`codex mcp add` takes the same form.)
2. In your app's project, tell your agent: "Set up UIWise." It adds one script that only loads in development.
3. Start your app, choose UIWise at the bottom right, pick something and choose **Send to agent**.
4. Tell your agent: "Apply my UIWise changes." Or say "Watch UIWise" once, and it keeps going.

It works with React apps in a browser, such as Next.js, Vite, React Router and Astro.

**You don't need TypeScript.** UIWise is written in TypeScript, but every component also comes as plain JavaScript. If your project has no `tsconfig.json`, your agent gets `.jsx` files. The shadcn CLI does the same when `components.json` has `"tsx": false`.

The components are HTML and CSS, so they don't work in React Native screens.

## Where things are

| Path | What it is |
| --- | --- |
| `registry/components/<group>/<id>/` | One component: a `.tsx` and a `.css` file. The groups are `buttons`, `action_buttons`, `alerts` and `inputs` |
| `registry/index.tsx` | The list of components, with sample words |
| `registry/kinds.ts` | The words on each component page |
| `views/`, `components/`, `app/` | The website |
| `packages/uiwise/src/cli.ts` | The MCP server |
| `packages/uiwise/src/bridge.ts` | Joins the panel in the browser to the agent |
| `packages/uiwise/src/panel.ts` | The panel that opens in your app |
| `packages/uiwise/bin/` | The compiled program. Made by `npm install`, not kept in Git |
| `packages/uiwise/skill/SKILL.md` | The design rules agents get |

## Add a component

Make its folder in the right group, such as `registry/components/buttons/my-button/`, then add it to `registry/index.tsx`. `npm run library` passes it to the website, the install links, the MCP server and the panel.

For a new group, add it to `registry/kinds.ts` with its `folder`, and to `KindId` in `packages/uiwise/src/types.ts`.

Write the component in TypeScript. The JavaScript version is made for you.

In the CSS, keep one plain rule for the main class (`.uw-solid-button {`) with one `property: value;` per line. That is the rule people's edits go into. Put `data-label` on the element that holds the main words.

## Before you publish

- Put `packages/uiwise` on npm, then set `RUN_MCP` in `components/config.ts` to `npx -y uiwise`.
- `npm test` checks the types, the library and the bridge.

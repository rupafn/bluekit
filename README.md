# UIWise

Pick an element in your running React app, swap it for a UIWise component or adjust it, and let your coding agent update the code.

```bash
npm install
npm run dev
```

The website opens at http://localhost:3000.

## Use it on one of your apps

1. Add the MCP server to your agent, with the real path to this folder:
   `claude mcp add uiwise -- node /path/to/uiwise/packages/uiwise/bin/uiwise.mjs`
   (`codex mcp add` takes the same form.)
2. In your app's project, tell your agent: "Set up UIWise." It adds one script that only loads in development.
3. Start your app, choose UIWise at the bottom right, pick something and choose **Send to agent**.
4. Tell your agent: "Apply my UIWise changes." Or say "Watch UIWise" once, and it keeps going.

It works with React apps in a browser. The components are HTML and CSS, so they don't work in React Native screens.

## Where things are

| Path | What it is |
| --- | --- |
| `registry/<id>/` | One component: a `.tsx` and a `.css` file |
| `registry/index.tsx` | The list of components, with sample words |
| `registry/kinds.ts` | The words on each component page |
| `views/`, `components/`, `app/` | The website |
| `packages/uiwise/` | The MCP server, the bridge and the in-app panel |
| `packages/uiwise/skill/SKILL.md` | The design rules agents get |

## Add a component

Make its folder in `registry/`, then add it to `registry/index.tsx`. `npm run library` passes it to the website, the install links, the MCP server and the panel.

In the CSS, keep one plain rule for the main class (`.uw-solid-button {`) with one `property: value;` per line. That is the rule people's edits go into. Put `data-label` on the element that holds the main words.

## Before you publish

- Put `packages/uiwise` on npm, then set `RUN_MCP` in `components/config.ts` to `npx -y uiwise`.
- `npm test` checks the library and the bridge.

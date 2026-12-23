<img src="public/logo.png" alt="" width="72">

# BlueKit

Frontend intelligence for AI coding agents. BlueKit is an MCP server and a set of React components. It has four parts:

- **Components.** 55 React components in 81 styles. Add them with shadcn, ask your agent, or swap them into your running app.
- **Motion.** 40 interactive animations with a playground, and advice on when to leave them out. They need only React.
- **Design intelligence.** Helps your agent choose a direction, pick components, and check its work against 25 principles and 23 audit rules.
- **Codebase intelligence.** Reads how a React project is organised and plans the smallest useful tidy-up, which you approve first.

Everything runs on your computer. There's no account, API key or extra AI service.

## Use it on one of your apps

You need Node.js 22.6 or newer. You don't need to download this repository.

1. In your app's folder, run `npx bluekitmcp init`. It asks which agents you use, shows every change, and writes nothing until you say yes. The [full guide](https://bluekit.dev/docs/agents) has steps for each one.
2. In your app's project, tell your agent: "Set up BlueKit." It adds one script that only loads in development.
3. Start your app, choose BlueKit at the bottom right, pick something and choose **Send to agent**.
4. Tell your agent "Watch BlueKit" once, and it applies each change as you send it. Or say "Apply my BlueKit changes" to do it one time.

If something doesn't work, run `npx bluekitmcp doctor` in your app's folder. It says what's wrong and how to fix it, and `--fix` offers repairs. The [guide](https://bluekit.dev/docs/troubleshooting) has more.

It works with React apps in a browser, such as Next.js, Vite, React Router and Astro.

**You don't need TypeScript.** BlueKit is written in TypeScript, but every component also comes as plain JavaScript. If your project has no `tsconfig.json`, your agent gets `.jsx` files. The shadcn CLI does the same when `components.json` has `"tsx": false`.

The components are HTML and CSS, so they don't work in React Native screens.

## Connect your agent

`npx bluekitmcp init` knows these. The project's own file is the default. Your personal file only changes with `--scope user`.

| Agent | Word for `--client` | Project file | Personal file | Checked against |
| --- | --- | --- | --- | --- |
| Claude Code | `claude` | `.mcp.json` | `~/.claude.json` | [Claude Code guide](https://code.claude.com/docs/en/mcp-quickstart) |
| Cursor and Grok Build | `cursor` | `.cursor/mcp.json` | `~/.cursor/mcp.json` | [Grok Build guide](https://docs.grok.com/build/agents-window/mcp.md), where Cursor's now leads |
| Codex | `codex` | `.codex/config.toml` | `~/.codex/config.toml` | [Codex guide](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) |
| VS Code and GitHub Copilot | `vscode` | `.mcp.json` | `~/.copilot/mcp-config.json` | [VS Code](https://code.visualstudio.com/docs/agents/reference/mcp-configuration), [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers) |

- `--dry-run` shows the changes and stops. `--yes` writes without asking, for scripts. `--folder` uses a folder you name.
- It only adds or updates the entry called `bluekit`. Before writing, it reads its own result again and stops if anything else differs.
- It leaves a file alone if it's broken, if a different server is already called `bluekit`, or if a project's file is a link to somewhere outside the project.
- Run from a download instead of npm, it connects that copy by its path.

If an agent changes its format, update `packages/bluekit/src/clients.ts`. The website's guide takes its examples from the same file.

## Design and project advice

Once BlueKit is connected, use your own words. Your agent decides which tools to use.

| Say this | What should happen |
| --- | --- |
| "Build a responsive account settings page." | It picks a direction and components, builds, then audits |
| "Improve my dashboard without changing what it does." | It audits, shows a plan, and changes what you choose |
| "Add a subtle water ripple to my homepage logo." | It checks that it suits the page, then adds it with quiet settings |
| "Recommend subtle animations for my SaaS dashboard." | It suggests a little feedback, and says what to leave still |
| "Review how my React project is organised." | It tells you what works and what doesn't. No files change |
| "Approve changes 1, 3 and 4." | It applies only those, updates the imports, and checks the result |

The same words suit Claude Code, Cursor, Codex and other agents that support MCP.

Connecting a server doesn't make an agent use it every time. The [Design intelligence](https://bluekit.dev/design#always-on) page has lines to add to `CLAUDE.md`, `AGENTS.md` or a Cursor rule.

| Tool | What it does |
| --- | --- |
| `get_design_guidelines` | Principles that fit a page, with limits and sources |
| `recommend_components` | Components for a task, and what's missing |
| `get_design_direction` | Layout, density, type and colour roles for a product |
| `recommend_motion` | Whether a page needs animation, and which. It can be none |
| `search_motion` | Finds an animation by what should happen |
| `get_motion_component` | An animation's files, options and limits |
| `audit_ui` | Checks JSX and TSX. It never runs the code |
| `suggest_ui_improvements` | An ordered plan for an existing page |
| `analyze_project_structure` | Framework, pattern, conventions and dependencies |
| `detect_structure_issues` | Circles, copies, misplaced files and more |
| `suggest_restructuring` | The smallest plan. It can be empty |
| `preview_restructuring` | The plan to read and approve, all or in part |
| `validate_restructuring` | Checks the project after the changes |

The older tools are `search_components`, `get_component`, `get_guidelines`, `get_setup`, `get_changes` and `finish_change`. They work as before, and `get_component` now adds short design guidance. There are also three prompts (`build_page`, `improve_page`, `organise_project`) and resources under `bluekit://`.

### What it reads

These tools only read. They can't change files or run commands. They read only the folder the server starts in, and skip `.env` files, keys, credentials, builds and anything in `.gitignore`.

| Setting | Meaning |
| --- | --- |
| `BLUEKIT_ROOTS` | Folders it may read, separated by `:` (`;` on Windows) |
| `BLUEKIT_MAX_FILES`, `BLUEKIT_MAX_FILE_KB` | Limits. They start at 4000 files and 300 KB |
| `BLUEKIT_MAX_RESPONSE` | Most characters in an answer. Starts at 40000 |
| `BLUEKIT_HOSTED=1` | Turns off file reading. The agent sends what's needed |

### Known limits

- The audit reads code. It can't see the page, so it can't judge looks, layout or real focus order.
- Styles chosen while the app runs aren't guessed. Tailwind contrast uses the default colours.
- Paths written as plain text aren't found when files move.
- Three references aren't fully verified. They're marked in `references.ts` and on the website.
- The approval rule is an instruction to your agent. BlueKit can't enforce it, so keep your agent's own confirmation prompts on.

## Teach your agent to design

The BlueKit skills in `skills/bluekit` are design rules your agent reads before it builds a page. Add them to any project:

```bash
npx skills add rupafn/bluekit
```

`npx shadcn@latest add "https://bluekit.dev/r/bluekit-skills.json"` does the same for Claude Code. The full guide is at https://bluekit.dev/docs/skills.

## Work on BlueKit itself

```bash
npm install
npm run dev
```

The website opens at http://localhost:3000. `npm install` also compiles the MCP server. To use your own copy in an agent, give it the path: `claude mcp add bluekit -- node /path/to/bluekit/packages/bluekit/bin/bluekit.mjs`

## Where things are

| Path | What it is |
| --- | --- |
| `registry/components/<group>/<id>/` | One component: a `.tsx` and a `.css` file. The groups are `buttons`, `action_buttons`, `alerts`, `inputs`, `actions`, `forms`, `display`, `navigation` and `overlays` |
| `registry/general.ts` | The page text for the 50 general components, such as select, tabs and dialog |
| `registry/motion/<category>/<id>/` | One animation: a `.tsx` and a `.css` file |
| `registry/motion/motion-kit.tsx`, `motion-gl.tsx`, `motion-water.tsx` | What the animations share: timing, springs, WebGL and water. They're installed with each animation that needs them |
| `registry/motion.ts` | The words, controls and limits of each animation |
| `components/motion/`, `views/motion.tsx`, `app/motion/` | The Motion pages, playground and example scenes |
| `packages/bluekit/src/intelligence/design/motion.ts` | Which animations suit which products, and when to use none |
| `registry/groups/` | A live example and the code to copy for each component. One file for each group, so a page loads only its own |
| `registry/index.tsx` | Every component, for the build. Pages don't import it, because it would load them all |
| `*-index.json`, `registry/names.json`, `previews.json`, `preview-styles.ts` | Made by `npm run library`. Light lists without source code |
| `next.config.ts` | How long browsers and Firebase's CDN keep each kind of file |
| `registry/kinds.ts` | The words on each component page |
| `views/`, `components/`, `app/` | The website |
| `.claude/skills/bluekit-design/` | The website's design pattern, for coding agents |
| `app/early/route.ts` | Saves early bird sign-ups in Cloud Firestore, in `earlyBirds`. It needs a Firestore database in the Firebase project, and works only on the live site |
| `packages/bluekit/src/cli.ts`, `init.ts` | The commands, and the one that connects a project to an agent |
| `packages/bluekit/src/clients.ts` | Each agent's files and what they look like |
| `packages/bluekit/src/config-edit.ts` | Adds BlueKit to a settings file without touching the rest |
| `packages/bluekit/src/doctor/` | The `doctor` command: the checks, the repairs and the report. It never runs a command from someone's settings |
| `packages/bluekit/src/server.ts` | The MCP server |
| `packages/bluekit/src/tools.ts` | The design and project tools |
| `packages/bluekit/src/workspace.ts` | The only code that reads project files |
| `packages/bluekit/src/intelligence/design/` | Principles, references, directions, recommendations and the audit. No file access |
| `packages/bluekit/src/intelligence/architecture/` | Project analysis, plans and validation. No file access |
| `registry/design.ts` | The design data for each component |
| `packages/bluekit/src/bridge.ts` | Joins the panel in the browser to the agent |
| `packages/bluekit/src/panel.ts` | The panel that opens in your app |
| `packages/bluekit/bin/` | Checks Node.js and starts the program |
| `packages/bluekit/dist/` | The compiled program. Made by `npm install`, not kept in Git |
| `packages/bluekit/README.md` | The page people see on npm |
| `skills/bluekit/` | The BlueKit skills: `SKILL.md`, and one file for each topic in `references/` |
| `views/docs.tsx`, `views/connect.tsx` | The docs pages |

## Keep the site light

- Never import `library.json`, `motion.json`, `registry/index.tsx` or `registry/kinds.ts` into a file that starts with `"use client"`. A test checks this.
- Use `QuietLink` from `components/link.tsx` for links in lists. It gets a page ready when you point at it, not when it's on screen.
- In the Motion gallery, heavy animations show a picture until someone plays them. `components/motion/turns.ts` sets how many can run at once.

## Add an animation

1. Make a folder in the right category, such as `registry/motion/text/my-effect/`, with `my-effect.tsx` and `my-effect.css`.
2. Add it to `registry/motion.ts`. The options and their starting values are read from the code, so write a comment above each one.
3. Add a scene in `components/motion/scenes/`.
4. If it uses new pictures, add a smaller copy, about 560 pixels wide, in `public/motion/small/`.
5. Run `node scripts/stills.mjs my-effect` for its still picture. The top of that file says what it needs.

`npm run library` checks it and passes it to the website, the install links and the MCP server. Each animation has a `tier`. Only `free` ones can be in this repository, and the build stops if one isn't. Paid ones would need a private registry of their own.

## Add a component

To add a new style of button, action button, alert or input, make its folder in the right group, such as `registry/components/buttons/my-button/`, then add it to `registry/groups/swap.tsx`. `npm run library` passes it to the website, the install links, the MCP server and the panel.

To add a new general component, make its folder in `actions`, `forms`, `display`, `navigation` or `overlays`. Then add its text to `registry/general.ts` and an example to the file for its group in `registry/groups/`. It gets its own page. The in-app panel can swap only buttons, action buttons, alerts and inputs. For the rest, ask your agent or use the install command.

Every component also needs an entry in `registry/design.ts`. The build stops if it names a principle or component that doesn't exist.

To add a principle, add it to `principles.ts` with its limits, and its sources to `references.ts`. Look each source up first, and set its status honestly. To add an audit rule, add its text to `RULES` and its check to `checks` in `audit/rules.ts`, with one test that it finds the problem and one that it leaves good code alone.

For a new group, add it to `registry/kinds.ts` with its `folder`, and to `KindId` in `packages/bluekit/src/types.ts`.

Write the component in TypeScript. The JavaScript version is made for you.

In the CSS, keep one plain rule for the main class (`.bk-solid-button {`) with one `property: value;` per line. That is the rule people's edits go into. Put `data-label` on the element that holds the main words.

## Put the website online

The website runs on Firebase App Hosting, with its settings in `apphosting.yaml`. Every push to `main` puts a new version online. If you use a domain other than `bluekit.dev`, change `HOME` in `components/config.ts`.

## Publish to npm

Only `packages/bluekit` goes on npm. `npm test` packs it, installs it in an empty project and runs it, and stops if anything is in it that shouldn't be.

1. Sign in with `npm login`. npm asks for two-factor authentication when you publish.
2. Set the version with `npm version patch -w packages/bluekit --no-git-tag-version`. Use `minor` for new features and `major` for changes that break things.
3. Look at it with `npm publish -w packages/bluekit --dry-run`, then publish with `npm publish -w packages/bluekit`.
4. Wait a few minutes. npm scans each upload before people can install it. Until then, `npm view` shows the old version (`0.0.0-stage` for a brand new package), and publishing again fails with “previously staged version”. If it takes much longer, look under **Staged Packages** on npmjs.com.
5. Check what people get with `npm view bluekitmcp version`.

To use another name, run `npm run name-package -- the-new-name`, then `npm install`.

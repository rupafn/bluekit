# Working with agents

For a first set-up, start with the [README](../README.md#start) or the [guide on the website](https://bluekit.dev/docs/agents).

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
| "Add a responsive login form to my application." | It finds the block, adds its files, and connects it to your sign-in |
| "Add a matcha-themed Pomodoro timer." | It finds the Bloom focus timer and sets `palette="matcha"` |
| "Use Bloom, but keep my brand colours." | It leaves the palette out, and sets the `--bloom-` variables to your colours |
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
| `recommend_bloom` | A plan with BlueKit Bloom: the aesthetic, its CSS variables, the components, and what to leave out |
| `search_bloom` | Finds a Bloom component by words, aesthetic or trigger |
| `get_bloom_aesthetic` | One aesthetic in full, as rules, CSS and design tokens |
| `recommend_blocks` | Which whole sections suit a request, why, and what the project has to provide. It says so when none fits. It knows the Bloom blocks and their colour collections |
| `search_blocks` | Finds a block by words, category or collection |
| `get_block` | One block: its files, an example with your settings, what to connect, and the design reasons |
| `get_motion_component` | The files, options and limits of an animation or a Bloom component |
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

## JavaScript projects

BlueKit is written in TypeScript, but every component also comes as plain JavaScript. If your project has no `tsconfig.json`, your agent gets `.jsx` files. The shadcn CLI does the same when `components.json` has `"tsx": false`.

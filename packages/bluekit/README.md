# BlueKit

React components, animations, design guidance and a visual editor for your AI coding agent. It's an MCP server, so it works with Claude Code, Codex, Cursor, VS Code and others.

- **54 components and 40 animations.** Your agent finds them, changes their styles and adds the files to your project. The code is yours. TypeScript and JavaScript both work.
- **Design guidance.** Your agent picks a direction before it builds, and checks its work against 23 rules afterwards.
- **A visual editor.** Click something in your running app, change it, and your agent updates the code.
- **Project advice.** It reads how your React project is organised and plans the smallest useful tidy-up.

Everything runs on your computer. There's no account or API key.

## Connect it

You need Node.js 22.6 or newer. In your project's folder, run:

```bash
npx bluekitmcp init
```

It finds the agent you use and adds BlueKit to that agent's settings file in the project. It keeps everything else in the file. Add `--dry-run` to see the change first, or `--agent claude,cursor` to choose.

Then tell your agent:

> Set up BlueKit in this project.

This adds the visual editor to your app, only for development.

### By hand

```bash
claude mcp add bluekit -- npx -y bluekitmcp
codex mcp add bluekit -- npx -y bluekitmcp
```

For other agents:

```json
{ "mcpServers": { "bluekit": { "command": "npx", "args": ["-y", "bluekitmcp"] } } }
```

If an agent on Windows can't start `npx`, use `cmd` as the command and put `"/c", "npx"` before the other arguments.

## Things to ask

- "Build a responsive account settings page."
- "Add a subtle water ripple to my homepage logo."
- "Improve my dashboard without changing what it does."
- "Apply my BlueKit changes." This applies what you picked in the visual editor.

## Settings

Set these as environment variables where your agent starts BlueKit.

| Name | What it does |
| --- | --- |
| `BLUEKIT_PORT` | Port for the visual editor. Starts as 4747 |
| `BLUEKIT_ROOTS` | Folders it may read, separated by `:` (`;` on Windows). Starts as the folder it runs in |
| `BLUEKIT_MAX_FILES`, `BLUEKIT_MAX_FILE_KB` | Reading limits. They start as 4000 files and 300 KB |

BlueKit only reads your project. It skips `.env` files, keys, builds and anything in `.gitignore`. Your agent makes the changes. The one time BlueKit writes a file itself is when you run `init`.

Guide: https://bluekit.dev/docs/connect

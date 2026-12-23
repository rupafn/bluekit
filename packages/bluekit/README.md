# BlueKit

React components, animations, design guidance and a visual editor for your AI coding agent. It's an MCP server, so it works with Claude Code, Codex, Cursor, VS Code and others.

- **55 components, 32 blocks, 40 animations and the 20 in Bloom.** Blocks are whole sections, such as a login form, a cart or an invitation. Your agent finds what fits, changes the style and adds the files to your project. You can change them there. TypeScript and JavaScript both work.
- **Design guidance.** Your agent picks a direction before it builds, and checks its work against 23 rules afterwards.
- **React Native and Expo.** The same guidance for apps: directions, themes with checked contrast, and 49 rules that read native code. The components themselves are for the web.
- **A visual editor.** Click something in your running app, change it, and your agent updates the code.
- **Project advice.** It reads how your React project is organised and plans the smallest useful tidy-up.

Everything runs on your computer. There's no account or API key.

## Connect it

You need Node.js 22.6 or newer. In your project's folder, run:

```bash
npx bluekitmcp init
```

It asks which agents you use, shows every change, and writes nothing until you say yes. Your other servers, settings and comments stay as they are.

Open your agent again, then test it:

> Use BlueKit to list available button components.

To add the visual editor to your app, only for development, ask:

> Set up BlueKit in this project.

### Check it

If something doesn't work, run this in your project:

```bash
npx bluekitmcp doctor
```

It checks Node.js, your project, your agents, the server and the visual editor, and says how to fix what's wrong. It changes nothing and sends nothing anywhere. Add `--fix` to choose repairs one by one, `--verbose` for details, or `--json` for scripts. The exit code is 0 if everything needed works, 1 if something doesn't, and 2 if the check couldn't finish.

### Options

| Option | What it does |
| --- | --- |
| `--client claude` | Choose the agent: `claude`, `cursor`, `codex`, `vscode` or `other`. Use commas for several |
| `--scope user` | Set it up for all your projects. Without it, only this project's files change |
| `--dry-run` | Show what would change, and change nothing |
| `--yes` | Write without asking, for scripts |
| `--folder <path>` | Use this folder instead of finding the project |

### By hand

| Agent | This project | All your projects |
| --- | --- | --- |
| Claude Code | `.mcp.json` | `~/.claude.json` |
| Cursor and Grok Build | `.cursor/mcp.json` | `~/.cursor/mcp.json` |
| Codex | `.codex/config.toml`, once you trust the project | `~/.codex/config.toml` |
| VS Code and GitHub Copilot | `.mcp.json` | `~/.copilot/mcp-config.json` |

The JSON files take this. In Copilot's own file, use `"type": "local"` and add `"tools": ["*"]`.

```json
{
  "mcpServers": {
    "bluekit": { "type": "stdio", "command": "npx", "args": ["-y", "bluekitmcp"] }
  }
}
```

Codex takes this:

```toml
[mcp_servers.bluekit]
command = "npx"
args = ["-y", "bluekitmcp"]
startup_timeout_sec = 60
```

Claude Code and Codex have commands of their own:

```bash
claude mcp add bluekit -- npx -y bluekitmcp
codex mcp add bluekit -- npx -y bluekitmcp
```

If an agent on Windows can't start `npx`, use `cmd` as the command and put `"/c", "npx"` before the other arguments.

Your agent decides for itself when to use a tool. Say "BlueKit" when you want to be sure.

## Things to ask

- "Build a responsive account settings page."
- "Add a subtle water ripple to my homepage logo."
- "Improve my dashboard without changing what it does."
- "Watch BlueKit." Say it once, and each change you send from the visual editor is applied.
- "Apply my BlueKit changes." This applies what you've sent so far, once.

## Settings

Set these as environment variables where your agent starts BlueKit.

| Name | What it does |
| --- | --- |
| `BLUEKIT_PORT` | Port for the visual editor. Starts as 4747 |
| `BLUEKIT_ROOTS` | Folders it may read, separated by `:` (`;` on Windows). Starts as the folder it runs in |
| `BLUEKIT_MAX_FILES`, `BLUEKIT_MAX_FILE_KB` | Reading limits. They start as 4000 files and 300 KB |

BlueKit only reads your project. It skips `.env` files, keys, builds and anything in `.gitignore`. Your agent makes the changes. BlueKit writes a file itself only when you run `init` or `doctor --fix` and say yes.

Guide: https://bluekit.dev/docs/agents

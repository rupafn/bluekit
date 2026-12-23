<img src="public/logo.png" alt="" width="72">

# BlueKit

Click a component in your running React app, change how it looks, and let your AI coding agent update the code. BlueKit gives Claude Code, Cursor, Codex and Copilot components to build with and design rules to follow.

[![npm](https://img.shields.io/npm/v/bluekitmcp?label=npm&color=1767db)](https://www.npmjs.com/package/bluekitmcp)
[![Tests](https://github.com/rupafn/bluekit/actions/workflows/check.yml/badge.svg)](https://github.com/rupafn/bluekit/actions/workflows/check.yml)

[Website](https://bluekit.dev) | [Components](https://bluekit.dev/components) | [Docs](https://bluekit.dev/docs) | [Report a problem](https://github.com/rupafn/bluekit/issues/new/choose)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.webp">
  <img src="docs/images/editor-light.webp" alt="A booking page with its button selected. A panel beside it offers seven button styles to swap it for.">
</picture>

## Start

You need Node.js 22.6 or newer, and a React app that runs in a browser, such as one made with Next.js, Vite, React Router or Astro. In your app's folder, run:

```bash
npx bluekitmcp init
```

It asks which agents you use, shows every change, and writes nothing until you say yes. Then:

1. Open your agent again and say "Set up BlueKit." It adds one script that only loads in development.
2. Start your app, choose **BlueKit** at the bottom right, change something and choose **Send to agent**.
3. Say "Watch BlueKit" once, and your agent applies each change as you send it.

If something doesn't work, `npx bluekitmcp doctor` says what's wrong and how to fix it.

## Add one component

No agent needed. Every component has an install command on its page, such as:

```bash
npx shadcn@latest add "https://bluekit.dev/r/solid-button.json"
```

The files go into your project, so you can change them. TypeScript and JavaScript both work.

BlueKit's components are its own code, written in React and CSS. They install with the shadcn CLI and use its registry format. BlueKit isn't affiliated with shadcn.

## What's in it

- **[Components](https://bluekit.dev/components).** 55 React components in 81 styles, from buttons to tables.
- **[Blocks](https://bluekit.dev/blocks).** 32 whole sections, such as a login form, pricing, a cart and a chat. They're made from the components above and handle waiting, mistakes and small screens. [Thirteen are in Bloom](https://bluekit.dev/bloom/blocks), with drawings that grow, open and count. You connect them to your own code.
- **[Motion](https://bluekit.dev/motion).** 40 interactive animations that need only React, and advice on when to use none.
- **[Bloom](https://bluekit.dev/bloom).** 20 more decorative components in eight aesthetics, with flowers drawn by hand.
- **[Design intelligence](https://bluekit.dev/design).** 25 principles and 23 audit rules that help an agent choose a direction, then check its own work.
- **[Mobile apps](https://bluekit.dev/design/mobile).** The same for React Native and Expo: directions for 22 kinds of app, themes with checked contrast, and 49 audit rules that read native code. Advice and checks only. There are no native components.
- **[Codebase intelligence](https://bluekit.dev/codebase).** Reads how a React project is organised and plans the smallest useful tidy-up. You approve it first.

| Motion | Bloom |
| --- | --- |
| [![Light moving through deep blue water](docs/images/motion.webp)](https://bluekit.dev/motion) | [![A bed of hand-drawn flowers under the title BlueKit Bloom](docs/images/bloom.webp)](https://bluekit.dev/bloom) |

## Things to ask your agent

- "Add a responsive login form to my application."
- "Build a daily task tracker where flowers bloom when I complete tasks."
- "Build a responsive account settings page."
- "Improve my dashboard without changing what it does."
- "Add a subtle water ripple to my homepage logo."
- "Review how my React project is organised."

[Working with agents](docs/agents.md) lists every tool, each agent's settings file and the known limits.

## What it does with your code

Everything runs on your computer. There's no account or API key, and BlueKit sends your code nowhere. Your agent has its own rules about that.

The MCP server only reads your project, and skips `.env` files, keys and anything in `.gitignore`. Your agent makes the changes. BlueKit writes a file itself only when you run `init` or `doctor --fix` and say yes.

## Limits

- It doesn't work in React Native, because the components are HTML and CSS.
- The audit reads code. It can't see the page, so look at the result yourself.
- The in-app panel can swap buttons, action buttons, alerts and inputs. For the rest, ask your agent.

## Work on BlueKit

```bash
git clone https://github.com/rupafn/bluekit.git
cd bluekit
npm install
npm run dev
```

The website opens at http://localhost:3000. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a component or an animation, and [Where things are](docs/architecture.md) is a map of the code. To report a security problem, see [SECURITY.md](SECURITY.md).

## Licence

BlueKit doesn't have a licence yet, so all rights are reserved for now. If you'd like to reuse the code, [open an issue](https://github.com/rupafn/bluekit/issues) and ask.

The fonts in `app/bloom/fonts` have their own licence, in the same folder.

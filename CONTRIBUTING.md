# Contributing

Bug reports and ideas are welcome. BlueKit [has no licence yet](README.md#licence), so please open an issue before you write code. That way we can agree on it first, and nobody's work is wasted.

## Report something

[Open an issue](https://github.com/rupafn/bluekit/issues/new/choose). For a problem with set-up, add what `npx bluekitmcp doctor --verbose` prints. It leaves out keys, but read it before you paste it. For a security problem, follow [SECURITY.md](SECURITY.md) instead.

## Set up

You need Node.js 22.6 or newer, or 24.

```bash
npm install
npm run dev
```

The website opens at http://localhost:3000. `npm install` also compiles the MCP server. To use your own copy in an agent, give it the path: `claude mcp add bluekit -- node /path/to/bluekit/packages/bluekit/bin/bluekit.mjs`

| Command | What it does |
| --- | --- |
| `npm run dev` | The website, rebuilt as you change files in `registry/` |
| `npm run library` | Checks every component and makes the data for the website and the MCP server |
| `npm test` | The library, the types and all tests. It also installs the npm package in an empty project, so it takes a few minutes |
| `npm run build` | The website as it goes online |

Files ending in `-index.json`, and `library.json`, `motion.json`, `bloom.json` and `blocks.json`, are made by `npm run library`. Don't edit them by hand, but do commit them.

## Before you send a change

1. `npm test` passes.
2. You've tried it with a keyboard, at phone width, in dark mode and with reduced motion.
3. You've read `.claude/skills/bluekit-design/SKILL.md`. It holds the design rules for the site and the components.
4. It's about one thing, and the message says why. Add a picture if something looks different.

## Add a component

To add a new style of button, action button, alert or input, make its folder in the right group, such as `registry/components/buttons/my-button/`, then add it to `registry/groups/swap.tsx`. `npm run library` passes it to the website, the install links, the MCP server and the panel.

To add a new general component, make its folder in `actions`, `forms`, `display`, `navigation` or `overlays`. Then add its text to `registry/general.ts` and an example to the file for its group in `registry/groups/`. It gets its own page. The in-app panel can swap only buttons, action buttons, alerts and inputs. For the rest, ask your agent or use the install command.

Every component also needs an entry in `registry/design.ts`. The build stops if it names a principle or component that doesn't exist.

To add a principle, add it to `principles.ts` with its limits, and its sources to `references.ts`. Look each source up first, and set its status honestly. To add an audit rule, add its text to `RULES` and its check to `checks` in `audit/rules.ts`, with one test that it finds the problem and one that it leaves good code alone.

For a new group, add it to `registry/kinds.ts` with its `folder`, and to `KindId` in `packages/bluekit/src/types.ts`.

Write the component in TypeScript. The JavaScript version is made for you.

In the CSS, keep one plain rule for the main class (`.bk-solid-button {`) with one `property: value;` per line. That is the rule people's edits go into. Put `data-label` on the element that holds the main words.

## Add an animation

1. Make a folder in the right category, such as `registry/motion/text/my-effect/`, with `my-effect.tsx` and `my-effect.css`.
2. Add it to `registry/motion.ts`. The options and their starting values are read from the code, so write a comment above each one.
3. Add a scene in `components/motion/scenes/`.
4. If it uses new pictures, add a smaller copy, about 560 pixels wide, in `public/motion/small/`.
5. Run `node scripts/stills.mjs my-effect` for its still picture. The top of that file says what it needs.

`npm run library` checks it and passes it to the website, the install links and the MCP server. Each animation has a `tier`. Only `free` ones can be in this repository, and the build stops if one isn't. Paid ones would need a private registry of their own.

## Add a block

1. Make a folder in the right category, such as `registry/blocks/forms/my-block/`, with `my-block.tsx` and `my-block.css`. Build it from the components in `registry/components`, and take what every block shares from `block-kit.tsx`.
2. Start every selector with `.bk-my-block`. Take colours from the `--b-` variables in `block-kit.css`, and use `@container block (…)` for small sizes, not `@media`.
3. Anything that needs a server is a callback, such as `onSubmit`. Never put an address, a key or a payment in a block.
4. Add its words to `registry/blocks.ts`, and a demo to `components/blocks/demos.tsx`. Only the demo may pretend.
5. Look at it at 375, 768, 1024 and 1440 pixels, in light and dark. Try every situation, with only the keyboard too.

### Add a Bloom block

It goes in `registry/blocks/bloom/`, with `useBloom` from `bloom-block.tsx`, and `bloom(…)` in `registry/blocks.ts`. Import only the plants it needs, each from its own file. It has to make sense with `decoration="none"`, and `art` has to say who drew what. To change a colour collection, edit `palettes.ts` and run `node scripts/palettes.ts`.

## Add to Bloom

Bloom works like Motion, with its files in `registry/bloom/motion/` or `registry/bloom/ui/` and its words in `registry/bloom.ts`. Colours come from `--bloom-` variables with a fallback. The flowers are the owner's drawings, traced into `bloom-flower.tsx` and `bloom-plants.tsx`, so ask for a new one instead of drawing it.

[Where things are](docs/architecture.md) is a map of the rest.

# Where things are

The website, the components and the MCP server share one repository. `npm run library` reads `registry/` and makes the data the other two use.

| Path | What it is |
| --- | --- |
| `registry/components/<group>/<id>/` | One component: a `.tsx` and a `.css` file. The groups are `buttons`, `action_buttons`, `alerts`, `inputs`, `actions`, `forms`, `display`, `navigation` and `overlays` |
| `registry/general.ts` | The page text for the 50 general components, such as select, tabs and dialog |
| `registry/motion/<category>/<id>/` | One animation: a `.tsx` and a `.css` file |
| `registry/motion/motion-kit.tsx`, `motion-gl.tsx`, `motion-water.tsx` | What the animations share: timing, springs, WebGL and water. They're installed with each animation that needs them |
| `registry/motion.ts` | The words, controls and limits of each animation |
| `components/motion/`, `views/motion.tsx`, `app/motion/` | The Motion pages, playground and example scenes |
| `packages/bluekit/src/intelligence/design/motion.ts` | Which animations suit which products, and when to use none |
| `registry/bloom/<motion or ui>/<id>/`, `registry/bloom.ts` | BlueKit Bloom. It uses the same build, playground and install steps as Motion. The flowers in `bloom-flower.tsx` and `bloom-plants.tsx` are hand drawings, traced into paths |
| `packages/bluekit/src/intelligence/bloom/` | Bloom's eight aesthetics, its search, and when to leave decoration out |
| `components/bloom/`, `views/bloom.tsx`, `app/bloom/` | The Bloom pages. Its fonts are in `app/bloom/fonts`, with their licence |
| `registry/blocks/<category>/<id>/`, `registry/blocks.ts` | Blocks: whole sections made from the components. They use the same build as Motion |
| `registry/blocks/block-kit.tsx`, `block-kit.css` | What all blocks share: colours worked out from the background, sending a form, focus on the first mistake, and prices |
| `registry/blocks/bloom/<id>/` | Bloom blocks. They have `collection: "bloom"` in `registry/blocks.ts` and show up on `/blocks` and `/bloom/blocks` |
| `registry/blocks/bloom-block.tsx`, `bloom-block.css` | What Bloom blocks share: colour collections, decoration, growth, and keeping things in the browser |
| `packages/bluekit/src/intelligence/bloom/palettes.ts`, `scripts/palettes.ts` | The eight colour collections, and the script that writes them into `bloom-block.css` |
| `registry/bloom/plant-<name>.tsx`, `bloom-plant.tsx` | One hand-drawn plant in each file, and what grows it. `bloom-plants.tsx` has all twelve by name |
| `registry/bloom/bloom-stalk.tsx`, `bloom-stamp.tsx` | A flower that grows from a seed, and a postage stamp |
| `packages/bluekit/src/intelligence/blocks/`, `block-brief.ts` | Finding blocks, planning a page with them, and what an agent gets |
| `components/blocks/`, `views/blocks.tsx`, `app/blocks/` | The Blocks pages. `demos.tsx` has the made-up answers of a server |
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
| `components/bloom/paper.tsx` | Bloom's flowers as wrapping paper, a stamp and a tart, for the example pages |
| `docs/` | These pages, and the pictures in the README |
| `views/docs.tsx`, `views/connect.tsx` | The docs pages |

## Keep the site light

- Never import `library.json`, `motion.json`, `registry/index.tsx` or `registry/kinds.ts` into a file that starts with `"use client"`. A test checks this.
- Use `QuietLink` from `components/link.tsx` for links in lists. It gets a page ready when you point at it, not when it's on screen.
- In the Motion gallery, heavy animations show a picture until someone plays them. `components/motion/turns.ts` sets how many can run at once.

---
name: bluekit-design
description: BlueKit's own design pattern. Use it for any change to how bluekit.dev looks or reads, including pages, sections, components, motion, docs, pictures and wording, even if the request doesn't mention design.
---

# BlueKit's design pattern

These are the owner's standing choices, so nobody has to repeat them. If a request says something different, follow the request.

First read `skills/bluekit/SKILL.md` and the parts it points to. Those are the general rules that BlueKit gives everyone. This file adds what's particular to this website, and wins where the two differ.

## How it should feel

Sleek and calm, as good as shadcn and uiarc.dev, without copying them. It must not look or read as if AI made it. The site is blue, white and near-black. Colour comes from real things: water, paper, glazed pots and BlueKit's own components.

## Never

- Orange and cream together, or the Inter font.
- A small label above a heading.
- A thick coloured border on one side of a box.
- The usual AI page: a centred headline, two buttons, then three equal cards with icons.
- Gradient text, glowing blobs, glass panels, purple-to-blue gradients, or emoji as icons.
- Sections that fade in as you scroll, or a hover effect on every card.
- Made-up customers, quotes, numbers or features. If something isn't built, say it's coming.
- "Pro" labels or locked features. There's nothing to buy yet.

## Colours and type

Use the variables at the top of `app/site.css`. Don't write new colours for text, lines or backgrounds.

| Variable | For |
| --- | --- |
| `--paper`, `--wash`, `--chip` | The page, quiet panels, small fills |
| `--ink`, `--soft` | Text, and less important text |
| `--line`, `--edge`, `--edge-2` | Dividing lines, borders, stronger borders |
| `--pick` | What's selected or focused. Nothing else |
| `--bad` | Errors |

- The banner's blues are fixed in both themes: `#14508C`, with `#0B2F54` for the code box.
- The font is Instrument Sans. Headings are weight 600 with tight letter spacing. Body text is 16px, and nothing is below 13px.
- Every page has a light and a dark theme. Component examples stay on a light surface in both.

## Layout

- Pages are 1280px wide at most, with 32px at the sides and 20px on phones.
- Line things up on the left. Put the heading on one side and the detail on the other, instead of centring everything.
- Separate sections with space and one thin line. Use a box only for something with its own actions.
- Don't give two sections in a row the same shape.
- Corners follow size: 8 or 9px on buttons and fields, 12px on panels, 14px on the largest.

## Use BlueKit to build BlueKit

- Look in `registry/components` and `registry/motion` before you write a button, field, carousel or effect. The home page uses `BasicInput`, `SolidButton`, `CopyAction`, `FanCarousel` and `WaterRipple`.
- If one nearly fits, add a small option to it, so everyone gets it. Don't copy it.
- Show real components in pictures. The Explore cards are in `public/examples/explore-*.webp`.
- The selection box with four square handles is BlueKit's own sign. Use it only for something being edited.

## Motion

- One large effect on a page. On the home page it's the water behind the banner, with nothing else moving in front of it.
- Don't put sample buttons or fields where people could take them for real ones. Show them inside a clear example.
- Movement has to explain something. If you can't say what, leave it out.
- Anything that moves by itself needs a Pause button. It stops off screen, and for people who ask for less movement.
- Load WebGL separately with `next/dynamic`, so the words never wait for it.

## Words

- British spelling. Short, common words, and short sentences.
- Sentence case everywhere, including buttons and menus.
- Headings say something: "Blocks are next. Early birds hear first."
- Buttons say what happens: "Browse components", not "Get started".
- Errors say what happened and what to do.
- Write for someone who hasn't used a coding agent before. Steps are numbered, with one action in each.

## Where things go

| What | Where |
| --- | --- |
| Pages | `views/`, shown by a one-line file in `app/` |
| Parts of the website | `components/` |
| Header and footer | `components/shell.tsx`. Both use the same menu |
| Website styles | `app/site.css`. Motion pages use `app/motion/motion.css` |
| Components people install | `registry/components/<type>/<name>/` |
| Animations people install | `registry/motion/<type>/<name>/` |

Lists of components run from A to Z.

## Before you finish

1. Look at the page at 1280, 820, 390 and 320px wide, in light and dark. Nothing may scroll sideways.
2. Use it with only the keyboard.
3. Turn on reduced motion and look again.
4. Try the empty, wrong, waiting and finished states of every form.
5. Run `npm test` and `npm run build`.
6. Read the "Never" list once more against what you made.

Don't commit, push, deploy or publish. The owner does that.

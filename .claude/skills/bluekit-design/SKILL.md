---
name: bluekit-design
description: BlueKit's own design pattern. Use it for any change to how bluekit.dev or a BlueKit component looks or reads, including pages, sections, new and existing library components, motion, docs, pictures and wording, even if the request doesn't mention design.
---

# BlueKit's design pattern

These are the owner's standing choices, so nobody has to repeat them. If a request says something different, follow the request.

First read `skills/bluekit/SKILL.md` and the parts it points to. Those are the general rules that BlueKit gives everyone. This file adds what's particular to BlueKit, and wins where the two differ.

## The idea

The website looks like BlueKit's own editor: crisp edges, exact values, and the small square handle from the logo to mark where you are. The product is the strongest thing on every page. If you could swap the logo and use the page for another company, it isn't finished.

It must not look or read as if AI made it.

## Never, on the website or in a component

- Orange and cream together.
- Inter, Roboto, Arial or a system font for text. Code is the exception.
- Purple gradients, blue-to-purple gradients, gradient text, glass or background blur.
- Glowing edges, soft glows on focus, glossy highlights, or shadows that only decorate.
- Pill shapes, except switches. Large corners.
- A small label above a heading, or a thick coloured border on one side of a box.
- A centred headline with two buttons and three equal cards.
- A box around every section, two sections in a row with the same shape, or empty space that groups nothing.
- Icons that only decorate, icons in tinted squares, emoji as icons.
- Floating shapes, dotted or grid backgrounds, and generic illustrations.
- Sections that fade in as you scroll, or a hover effect on every card.
- Invented quotes, customers, logos or numbers. If something isn't built, say it's coming.
- Lines such as "Elevate your workflow", "Unlock your potential" and "Build beautiful experiences".
- "Pro" labels or locked features. There's nothing to buy yet.
- Sample buttons or fields where people could take them for real ones. Show them inside a clear example.

Motion components may use light, blur and gradients when that is the effect, such as Blur reveal or Aurora. That's one exception.

The other is BlueKit Bloom (`registry/bloom`, everything under `/bloom`). It has its own look, set by the `--bloom-` variables, and may use serif headings, paper, ribbon and flowers. The rest still holds there: no glass, glow, pill badges, small label above a heading, emoji, rows of equal cards, thick line on one side, purple gradient or invented quotes. In Bloom:

- A drawing does a job: it shows a state, holds something, or marks progress. One decorative moment in each view.
- The flowers are the owner's own Procreate drawings, traced into `bloom-flower.tsx` (from the front) and `bloom-plants.tsx` (whole plants). Use these. `components/bloom/paper.tsx` makes them into paper, a stamp and a tart. Never put the owner's original paintings in this repository. Never invent another flower or use an icon set. If something is missing, ask for a drawing.
- Colours come from `--bloom-` variables with a fallback, so all eight aesthetics work. `packages/bluekit/test/bloom.test.ts` checks contrast.
- Bloom blocks (`registry/blocks/bloom`) use a colour collection from `palettes.ts`, and pink isn't the default. Each has its own composition: a planner page, a letter, a wreath, a garden. The drawing shows something, such as time or progress, and the same thing is written in words.
- Never scold: no streaks, no wilting, nothing about missed days. Don't claim that flowers or colours make people calmer or faster.
- It must work with a keyboard, on a phone, and with reduced motion before it's pretty.

## Blocks

Blocks (`registry/blocks`) are whole sections that people put in their own product, so they stay quiet and take on its colours.

- Build them from BlueKit's components. Don't write a second button or field.
- Divide with space and lines, not boxes. One filled button in each block.
- Every colour comes from a `--b-` variable, which follows the background. Text has to pass WCAG AA on any background people pick.
- Handle empty, wrong, waiting, failed and finished. Keep what people typed when something fails.
- No server address, key, payment or sign-in provider. Those are typed callbacks.
- Marketing starts switched off, and terms start unticked. No countdowns, false scarcity or made-up reviews.
- Example data says it's an example, and reads like a real business.

## Website: colours, type and corners

Use the variables at the top of `app/site.css`. Don't write new values in the page styles.

| Variable | For |
| --- | --- |
| `--paper`, `--wash`, `--chip` | The page, quiet panels, small fills |
| `--ink`, `--soft` | Text, and less important text. Navy, not black or grey |
| `--line`, `--edge`, `--edge-2` | Dividing lines, borders, stronger borders |
| `--blue`, `--blue-2`, `--on-blue` | Main actions, what's selected, focus and "you are here". `--blue-2` is for hover, `--on-blue` for text on it. Never decoration |
| `--bad` | Errors |
| `--r1`, `--r2`, `--r3` | Corners of 2, 4 and 6px: small marks, controls, panels |
| `--t1` to `--t8` | Text sizes, from 13px to 46px |
| `--narrow` | The narrow cut of the font, for large headings |

- The font is Instrument Sans. `h1` and `h2` use its narrow cut. Headings under 20px use the normal width.
- The banner's blues are fixed in both themes: `#14508C`, with `#0A2A4A` for the command box.
- Every page has a light and a dark theme. Component examples stay on a light surface in both.
- The square handle marks the current page in every list. The box with four handles is only for something being edited.

## Library components

People put these in their own apps, so they stay neutral: near-black, white and grey, in the app's own font.

- Corners: 4px on small marks, 6px on controls, 10px on panels and pictures. Full circles only for faces, radio buttons, dots, sliders and round arrow buttons.
- Shadows only on things that float. Menus, popovers and toasts: `0 4px 16px #18181B1F`. Dialogs: `0 12px 32px #18181B2E`.
- Fields show focus with a darker border and `0 0 0 1px` in the same colour. Buttons and links use a 2px outline, 2px away.
- Flat colours. A gradient is fine only to keep words readable on a photo, or to draw a control such as a slider.
- Each style of a component has to differ in how it works or what it's for, not only in decoration.

## Layout

- Pages are 1280px wide at most, with 32px at the sides and 20px on phones.
- Line things up on the left. Put the heading on one side and the detail on the other.
- Separate sections with space and one thin line. Use a box only for something with its own actions.
- Lists of components are one ruled sheet, from A to Z.

## Use BlueKit to build BlueKit

- Look in `registry/components` and `registry/motion` before you write a button, field, carousel or effect.
- If one nearly fits, add a small option to it, so everyone gets it. Don't copy it.
- Show working components, not drawings of them. Name the motion you use and link to it, as the banner does.
- The Explore cards are pictures of real parts, in `public/examples/explore-*.webp`. Make them again if those parts change.

## Motion

- One large effect on a page. On the home page it's the water behind the banner.
- Movement has to explain something. If you can't say what, leave it out.
- Anything that moves by itself needs a Pause button. It stops off screen, and for people who ask for less movement.
- Load WebGL separately with `next/dynamic`, so the words never wait for it.

## Words

- British spelling. Short, common words, and short sentences.
- Sentence case everywhere, including buttons and menus.
- Headings say something: "Blocks are here. Early birds hear what's next."
- Buttons say what happens: "Browse components", not "Get started".
- Errors say what happened and what to do.
- Write for someone who hasn't used a coding agent before. Steps are numbered, with one action in each.

## Where things go

| What | Where |
| --- | --- |
| Pages | `views/`, shown by a one-line file in `app/` |
| Parts of the website | `components/` |
| Header and footer | `components/shell.tsx`. Both use the same menu |
| Website styles | `app/site.css`. Motion pages use `app/motion/motion.css`, Bloom pages add `app/bloom/bloom.css`, and Blocks pages `app/blocks/blocks.css` |
| Components people install | `registry/components/<type>/<name>/` |
| Animations people install | `registry/motion/<type>/<name>/` |
| Blocks people install | `registry/blocks/<category>/<name>/`, with their words in `registry/blocks.ts` |
| Bloom components people install | `registry/bloom/<motion or ui>/<name>/`, with their words in `registry/bloom.ts` |

## Before you finish

1. Look at the page at 1280, 820, 390 and 320px wide, in light and dark. Nothing may scroll sideways.
2. Use it with only the keyboard, and with reduced motion on.
3. Try the empty, wrong, waiting and finished states of every form.
4. Run `npm test` and `npm run build`. The tests check library components for glass, glows, pills and stray corner sizes.
5. Ask: would this work for another product with a new logo? Does each section help someone? Is the product the strongest thing here? If not, keep going.

Don't commit, push, deploy or publish. The owner does that.

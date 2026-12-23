# BlueKit Bloom

What was asked for, and where it is. A box is ticked only when the part works and has been looked at in a browser.

## 1. Foundation

- [x] Look at the registry, motion build, MCP server, docs and tokens before writing anything
- [x] Bloom's `--bloom-` variables, with a fallback in every component
- [x] `/bloom`, `/bloom/[slug]` and `/bloom/aesthetics/[slug]`, all made at build time
- [x] Menu and footer entry with its own flower icon
- [x] Same registry as Motion: `/r/<id>.json`, `/code/<id>.json`, `registry.json`
- [x] Flowers from the owner's Procreate drawings: `bloom-flower.tsx` and `bloom-plants.tsx`
- [x] Self-hosted fonts with their licence, downloaded only where they're used

## 2. Flagships

- [x] Bloom Button
- [x] Butterfly Hover
- [x] Embroidery Progress Bar
- [x] Wax Seal Reveal
- [x] Habit Garden

## 3. Landing page, playground and docs

- [x] Hero with the real Growing Garden, tied to the pointer and a slider
- [x] Working demonstrations: an invitation and its answer, a week of habits, motion, controls
- [x] Index of all 20, with search and a filter by aesthetic
- [x] Eight aesthetics, each cover in its own style
- [x] Playground: aesthetic, type, background, dark version, desktop, phone, reduced motion, replay, reset
- [x] Copy the code, install command, CSS variables and agent request
- [x] A page for each component, in the same order as the Motion docs
- [x] Bloom in the homepage's Explore carousel

## 4. The other components

Motion

- [x] Petal Cursor
- [x] Ribbon Reveal
- [x] Pressed Flowers
- [x] Pearl Loading
- [x] Ink Bloom
- [x] Handwritten Underline
- [x] Growing Garden

Interface

- [x] Journal Date Picker
- [x] Vintage Postage Notification
- [x] Scrapbook Gallery
- [x] Bookmark Tabs (its id is `bloom-bookmark-tabs`, because BlueKit already has a `bookmark-tabs`)
- [x] Perfume Bottle Colour Picker
- [x] Tea Timer
- [x] Botanical Checkbox
- [x] Ribbon Toggle

## 5. Aesthetics and MCP

- [x] Soft Editorial, Botanical, Coquette, Vintage Journal, Quiet Luxury, Porcelain, French Pâtisserie, Midnight Feminine
- [x] For each: palette, type, spacing, edges, surfaces, illustration, motion, components, examples, what to leave out
- [x] Dark versions where they suit, and a reason where they don't
- [x] CSS variables and design tokens to copy
- [x] An example page for each, with its own layout
- [x] `search_bloom`, `get_bloom_aesthetic` and `recommend_bloom`
- [x] `search_components`, `get_component` and `get_motion_component` know Bloom
- [x] The five requests in the brief are tests
- [x] Advice never comes from someone's gender. A test checks it

## 6. Checks

- [x] Type check, 186 tests, production build
- [x] All 20 installed in an empty project, type-checked in strict mode and shown without the website
- [x] Every interaction tried in Chrome, with a mouse or a keyboard
- [x] axe on all Bloom pages, light and dark
- [x] No sideways scrolling at 375 pixels
- [x] Reduced motion
- [ ] Safari and Firefox
- [ ] A real phone, and a real screen reader

## Waiting for the owner

- [x] The owner's paintings are out of the repository. The traced flowers stay
- [ ] Commit, push and publish

## Bloom blocks

Each was used in a browser and looked at at 375, 768, 1024 and 1440 pixels, in light and dark, with drawings on and off.

- [x] Grow your garden (`bloom-task-garden`)
- [x] Floral developer introduction (`bloom-developer-intro`)
- [x] Pomodoro focus timer (`bloom-focus-timer`)
- [x] Weekly habit tracker (`bloom-habit-tracker`)
- [x] Animated invitation (`bloom-invitation`)
- [x] Personal link in bio (`bloom-link-in-bio`)
- [x] Botanical daily checklist (`bloom-daily-checklist`)
- [x] Reading progress (`bloom-reading-progress`)
- [x] Gratitude journal (`bloom-gratitude-journal`)
- [x] Floral contact form (`bloom-contact-form`)
- [x] Career timeline (`bloom-career-timeline`)
- [x] Floral project showcase (`bloom-project-showcase`)
- [x] Botanical newsletter (`bloom-newsletter`)

Around them

- [x] `/bloom/blocks`, and a filter for Bloom on `/blocks`. Each block has one definition and one page, `/blocks/<id>`
- [x] `/bloom/illustrations`, with the twelve plants, four flowers and five stages of growth
- [x] Five working blocks on the Bloom page
- [x] Eight colour collections, light and dark, checked for contrast on all thirteen
- [x] Playground: collection, own colours, type, size, decoration, drawings, movement, undo and redo
- [x] `search_blocks`, `get_block` and `recommend_blocks` know Bloom, its collections and brand colours

Asked for, and done another way

- Tulip and lavender. There are no drawings of them, so the garden uses blossom, cosmos, daisy and violet, with rose, lily and daffodil behind. When there's a drawing, it can be added.
- A flower pot and a watering can. No block needed them.

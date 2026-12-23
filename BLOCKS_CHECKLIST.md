# BlueKit Blocks

What was asked for, and where it is. A box is ticked only when the block works, has been used in a browser, and has been looked at at 375, 768, 1024 and 1440 pixels, in light and dark.

## The first 20 blocks

Authentication

- [x] Login form (`login-form`)
- [x] Registration form (`registration-form`)
- [x] Forgot password (`forgot-password`)

Marketing

- [x] Pricing comparison (`pricing-comparison`)
- [x] Newsletter subscription (`newsletter-subscription`)
- [x] FAQ section (`faq-section`)
- [x] Hero section (`hero-section`)

Forms

- [x] Contact form (`contact-form`)

Navigation

- [x] Responsive navbar (`responsive-navbar`)
- [x] Footer (`footer`)

Dashboard

- [x] Statistics overview (`statistics-overview`)
- [x] Progress overview (`progress-overview`)

Settings

- [x] Profile settings (`profile-settings`)
- [x] Notification preferences (`notification-preferences`)

E-commerce

- [x] Product card (`product-card`)
- [x] Shopping cart summary (`cart-summary`)

AI interfaces

- [x] AI prompt composer (`ai-prompt-input`)
- [x] Chat messages (`chat-messages`)

Productivity

- [x] Daily task list (`daily-task-list`)

Bloom

- [x] Floral newsletter. It's now the Botanical newsletter (`bloom-newsletter`), and its old address still works. The other Bloom blocks are in BLOOM_CHECKLIST.md

## Pages

- [x] `/blocks`, with search, categories, a count, three screen sizes, light and dark, and copying of the install command and the code
- [x] `/blocks/<id>` for each, made at build time
- [x] Customise: words, lists, colours, corners, space, shadow, movement, reset, and the code that matches
- [x] Situations to look at, such as a failed server or an empty cart
- [x] In the menu, the footer and the homepage

## Agents

- [x] `search_blocks`, `get_block` and `recommend_blocks` in the same MCP server
- [x] `search_components` and `get_component` know blocks
- [x] Install from `/r/<id>.json`, with every file in one answer

## Checks

- [x] The files type-check in strict mode, and need only React
- [x] axe on every block page, in light and dark, on a phone and a desktop
- [x] Contrast on eleven pairs of colours that people might pick
- [x] Tests in `packages/bluekit/test/blocks.test.ts`

## Not done, on purpose

- Payments, sign-in providers, model providers and paid blocks
- Blocks in the visual editor. It changes components, and a block is made of them

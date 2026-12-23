---
name: bluekit
description: Design rules for building or changing web pages, React Native and Expo apps, screens and components. Use for any task that affects how something looks or reads, including new pages, redesigns, forms, buttons and "make this look better".
---

# BlueKit design skills

Your job is to make something that looks like a person designed it for this app. Most generated pages look alike because they start from the same template. Start from the app and its content instead.

## Before you write code

1. Look at the app. Find its fonts, colours, spacing, corner sizes and existing components. Use them.
2. Read `references/brand.md` if it exists. Its rules come before the ones here.
3. Get the real content. Use words, prices and data from the project or the person. If something important is missing, ask. Don't invent customers, quotes or numbers.
4. Say in one sentence what this page must help someone do. Give that the most space.

## Read the parts you need

| Working on | Read |
| --- | --- |
| Page structure, spacing, cards, grids | `references/layout.md` |
| Fonts, sizes, headings | `references/type.md` |
| Colour, borders, shadows, dark mode | `references/color.md` |
| Headings, buttons, errors, empty screens | `references/words.md` |
| Forms, inputs, buttons, keyboard use | `references/controls.md` |
| Hover, loading, transitions, animation | `references/motion.md` |
| A React Native or Expo app | `references/mobile.md` |

For a whole page, read layout, type, color and words.

## Never do these

- A small label above a heading, such as "OUR FEATURES". Write a better heading.
- A thick coloured border down the left of a card.
- A centred headline, a line of grey text, two buttons, then three equal cards with icons.
- Purple or blue gradients, gradient text, glowing edges, glass panels, or shapes floating in the background.
- An orange and cream palette, or Inter, Roboto, Arial or the system font as the main typeface, unless the app already uses them.
- Pill shapes on everything, or one large corner size on every box.
- A card around every section, or an icon in a tinted square above every heading. An icon has to help someone find or do something.
- Two sections in a row with the same layout, or large empty gaps that group nothing.
- Emoji as icons, or generic made-up illustrations. Show the real product.
- Every section fading in as you scroll, or a movement nobody asked for.
- Invented quotes, customer logos or numbers, or lines such as "Elevate your workflow" and "Unlock your potential".

These rules are for the page and for each component in it. If the person asks for one of these styles, do what they ask.

## If BlueKit is connected

- New page: call `get_design_direction` and `recommend_components` first.
- Page that exists: call `audit_ui` and `suggest_ui_improvements`. Show the plan, and change only what the person chooses.
- A whole section, such as sign-in, pricing, a cart, settings or a chat: call `recommend_blocks`, then `get_block`. Give it the app's colours, connect its callbacks to the app's own code, and replace every example word and number.
- A section in the Bloom look, such as a garden of tasks, a focus timer or an invitation: `recommend_blocks` finds it. Let the person choose the palette, or leave it out to keep their own colours. Only one block on a page gets a lot of decoration.
- Animation or effects: call `recommend_motion` first, and say why it fits. Add one only if the person wants it.
- BlueKit Bloom, or a look such as botanical, coquette, porcelain or quiet luxury: call `recommend_bloom`. Set the variables it gives you once, build the page, and add one decorative piece last. Never choose this look because of someone's gender.
- Finished: call `audit_ui` on the files you changed, and fix confirmed issues.
- A React Native or Expo app: read `references/mobile.md`, and pass `framework: "react-native"`. Never import BlueKit's web components there.
- Moving files: always show `preview_restructuring` and wait for a clear yes.

Call `search_components` before you write a button, input or alert yourself. Use `get_component` with styles that match the app.

## Check before you finish

Look at the page if you can, at 1280px and 360px wide. Fix what fails, then say what you checked. If you only read the code, say that. Don't claim you saw the page.

- One main button on each screen.
- Someone can tell what the page is for in five seconds.
- Text contrast is at least 4.5 to 1.
- Everything works with a keyboard, and you can see where the focus is.
- Nothing overflows at 360px, with long words and real data.
- Loading, empty and error states exist.
- Nothing from "Never do these" is left.

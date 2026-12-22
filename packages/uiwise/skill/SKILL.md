---
name: uiwise
description: Use when building or changing a web page or screen, or when the person mentions UIWise, so that the result looks designed and not generated.
---

# UIWise

1. Look at the app first. Use its fonts, colours, spacing and corner sizes.
2. Call `search_components` before writing a control yourself. Use `get_component` with styles that match the app.
3. Use real words and data from the app. If there are none, ask.

## Don't

- Don't put a small label above a heading. If the heading needs it, rewrite the heading.
- Don't use a thick coloured border on the left of a card.
- Don't use the Inter font, or an orange and cream palette, unless the app already does.
- Don't use the stock page: centred headline, two buttons, three equal cards with icons.
- Don't put everything in cards. Use space and alignment first.
- Don't use gradient text, glowing blobs, or emoji as icons.
- Don't make every section fade in.

## Check before you finish

- One main button on each screen.
- Text contrast is at least 4.5 to 1.
- Everything works with a keyboard, and you can see where the focus is.
- It works at 360px wide, with long words and with nothing in it.
- Loading, empty and error states are there.

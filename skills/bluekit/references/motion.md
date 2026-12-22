# Motion

Movement should explain something: where a thing came from, what changed, or that it's still working.

## Rules

- Move things because a person did something. By default, don't animate the page as it loads or scrolls.
- Keep it short: 80 to 150ms for presses and colour, 200 to 300ms for things that open.
- Start fast and end slowly: `cubic-bezier(0.3, 0.9, 0.3, 1)`.
- Animate `transform` and `opacity`. Animating `height` or `top` can stutter.
- Not every card needs a hover effect. Use it to show what can be clicked.
- Keep a button the same width when its words change.
- Turn movement off for people who ask for less.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## When a bigger animation is fine

Leave it out unless the person asked for it, or the page has one moment that deserves it.

- A portfolio, a launch, a luxury product, a film or an album can carry one showpiece. One, on the whole page.
- A shop can bring a product photo to life. Keep it out of lists and checkout.
- A dashboard, a bank, a clinic, a form and a settings page need feedback only: saved, sent, failed.
- Don't let it delay reading or clicking. The page has to make sense with it turned off.
- Anything that moves by itself for more than five seconds needs a way to pause it.
- Use one WebGL effect on a page. Look at it on a phone.

If BlueKit is connected, call `recommend_motion` with the product and the page. It may say that nothing is needed. Then use `get_motion_component` for the files, and lower the settings until it feels quiet next to the rest of the page.

# Type

## Rules

- Use the app's fonts. For a new project, choose one that suits the subject, and say why. Don't pick Inter by habit.
- One or two families is enough.
- Use few sizes with clear steps, such as 14, 16, 20, 28 and 44px. Sizes that are nearly the same look like mistakes.
- Body text is 16px or larger. Nothing is below 13px.
- Large headings need tighter lines: about 1.05 to 1.15. Body text needs about 1.5.
- Show importance with size and weight first, then colour.
- Write in sentence case. Don't use all capitals for labels.
- Don't colour or slant one word in a heading for effect.
- Use `font-variant-numeric: tabular-nums` for numbers in columns.

Don't:

```html
<p class="uppercase tracking-widest text-xs text-indigo-500">Pricing</p>
<h2 class="text-4xl">Simple, <span class="text-indigo-500">transparent</span> pricing</h2>
```

Do:

```html
<h2>$48 a class, or $160 for four</h2>
```

# Layout

## Let the content choose the shape

Ask what the content is, then pick the structure.

| Content | Use |
| --- | --- |
| Things people compare | A table |
| Steps in order | A numbered list |
| Items of different importance | One large, the rest small |
| Many similar items to scan | A plain list with lines between |
| One thing with its own actions | A card |

Three equal cards are only right when there are three equal things.

## Space does the grouping

Put related things close together and unrelated things far apart. Try space first, then a line, then a background. Use a card last.

Don't:

```html
<div class="card">
  <div class="card"><h3>Opening hours</h3></div>
  <div class="card"><p>Monday to Friday, 9am to 5pm</p></div>
</div>
```

Do:

```html
<section>
  <h3>Opening hours</h3>
  <p>Monday to Friday, 9am to 5pm</p>
</section>
```

## Rules

- Line things up on the left by default. Centre only short text, such as an empty screen.
- Use a small set of gaps, such as 4, 8, 12, 16, 24, 40 and 72px.
- Make the gap above a heading larger than the gap below it.
- Vary the sections. If two in a row have the same structure, change one or join them.
- Keep lines of text under about 70 characters.
- On phones, stack in order of importance, not in the order of the desktop columns.

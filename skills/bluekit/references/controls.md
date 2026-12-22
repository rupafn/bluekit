# Forms and controls

## Rules

- Use real elements: `<button>` for actions, `<a>` for going somewhere, `<label>` for every field.
- One filled button on each screen. Make the others quieter.
- Ask only for what you need now. Each field you remove helps.
- Put labels above fields. A placeholder is an example, not a label.
- Set the right `type`, `name` and `autocomplete`, so phones show the right keyboard.
- Put the error next to its field, and keep what the person typed.
- Don't turn off the submit button to show that something is missing. Let people press it, then show what to fix.
- Controls are at least 44px tall on phones. Input text is at least 16px, or iPhones zoom in.
- Design every state: normal, hover, focus, pressed, loading, off and error.
- Never remove the focus outline without adding a clearer one.
- Ask again before anything that can't be undone.

Don't:

```html
<input placeholder="Email">
<div class="btn" onclick="send()">Submit</div>
```

Do:

```html
<label for="email">Email for your ticket</label>
<input id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com">
<button type="submit">Book a place</button>
```

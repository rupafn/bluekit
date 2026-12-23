# Colour

## Rules

- Use the app's own colours and variables. Add a new one only when it has a job.
- Most of the page is one background and one text colour. Give one accent colour to the things people act on.
- Don't use the accent for decoration. If everything is blue, nothing looks clickable.
- Keep green, yellow and red for success, warning and error. Always add words or an icon.
- Text needs contrast of 4.5 to 1. Large text, icons and the borders of inputs need 3 to 1.
- Placeholder text counts as text.
- Use one shadow style, for things that really float, such as menus and dialogs. Everything else gets a line or nothing.
- Use three corner sizes at most: small marks, controls and panels, such as 2, 6 and 10px. Keep full circles for faces, switches and radio buttons.
- Show focus with a clear line, not a soft glow.
- Fill with flat colour. A gradient is fine where it does a job, such as keeping words readable on a photo.

## Dark mode

- Don't just swap black and white. Use a very dark grey and an off-white.
- Show height with a lighter background. Shadows hardly show.
- Check the accent again. It often needs to be lighter.

Don't:

```css
.card {
  border-left: 4px solid #6366F1;
  background: linear-gradient(135deg, #EEF2FF, #FDF2F8);
  box-shadow: 0 10px 40px rgba(99, 102, 241, 0.2);
}
```

Do:

```css
.card {
  background: #FFFFFF;
  border: 1px solid #E0E0E5;
}
```

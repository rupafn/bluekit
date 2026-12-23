# Changelog

What changed in [`bluekitmcp`](https://www.npmjs.com/package/bluekitmcp). The website changes more often.

## Not on npm yet (0.1.3)

- **Mobile design intelligence**, for React Native and Expo. Pass `framework: "react-native"` to the design tools you already have, and they answer for apps: 22 kinds of app, 22 kinds of screen, 30 principles and 117 guides, with sources.
- **`audit_ui` reads React Native.** Until now it said there was nothing to fix, because it only understood HTML. It now has 49 rules for native code. It follows themes, dark mode, `Platform.select` and NativeWind, and lists what it couldn't work out.
- **Two new tools.** `generate_mobile_theme` makes a theme file from a brand colour. `audit_mobile_consistency` compares the screens of an app.
- A `mobile.md` skill, and an `improve_app` prompt.
- **Bloom blocks.** 13 whole sections with hand-drawn plants, among them Grow your garden, a focus timer, a habit tracker and an invitation. Eight colour collections, and four levels of decoration.
- **Blocks.** 32 whole sections in all, made from BlueKit components, with the tools `search_blocks`, `get_block` and `recommend_blocks`. `search_components` finds them too.
- **Bloom.** 20 components and eight aesthetics, with the tools `search_bloom`, `recommend_bloom` and `get_bloom_aesthetic`.
- Design rules in the skills now cover the components too.

## 0.1.2

- **Doctor.** `npx bluekitmcp doctor` checks the set-up and says how to fix it. `--fix` offers repairs.
- **Grid**, in six styles.
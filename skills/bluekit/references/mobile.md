# Mobile apps

For React Native and Expo. BlueKit's components, blocks and animations are for the web, so they can't be imported here. Use them to see structure and wording.

## Before you write code

1. Find the app's theme, its Button and Input, and its navigation library. Keep them.
2. Say in one sentence what people open this screen for. That comes first, and it's visible without scrolling on a small phone.
3. Decide what can go. A greeting, a quote, four number cards and a banner usually can.

## Rules

- Targets are 44 by 44 pt on iOS and 48 by 48 dp on Android. `hitSlop` counts, but it stops at the parent's edge.
- Icons without words need `accessibilityLabel`. `Pressable` needs `accessibilityRole`. Say what's selected, checked, busy or disabled with `accessibilityState`.
- Never set `allowFontScaling={false}`. Use `minHeight` instead of `height` around text.
- Read edges with `useSafeAreaInsets` from `react-native-safe-area-context`. React Native's own `SafeAreaView` is deprecated.
- Three to five tabs, each with a word. Details open in the native stack.
- One sheet or modal at a time. Give `Modal` an `onRequestClose`, so Android's back works.
- Swipes, drags and long presses are shortcuts. The same action also has a button.
- Style the pressed state. Use `android_ripple` on Android.
- Colours come from a theme with light and dark. Check the contrast in both.
- Reanimated follows the setting for less movement. `Animated` doesn't, so check `AccessibilityInfo`.
- Lists that can grow use `FlatList`. Timers count from a start time and are cleared.
- Plan for empty, loading, failed, offline, very long text and the largest text size.

## Avoid the usual look

Purple to blue gradients, frosted cards, a card in a card, large round corners on everything, emoji as icons, every row fading in, and lines such as "Welcome back, superstar!". Each has a good use. If nobody chose it, leave it out. Don't swap it for another cliché, such as cream paper with a terracotta button.

Never make up streaks, user counts, reviews or results. Don't shame people for a break. Offer a small next step.

## If BlueKit is connected

- `get_design_direction` with `framework: "react-native"`, the kind of app, the screen and what people want to do. Show the person the look and the two others.
- `generate_mobile_theme` for a theme file with checked contrast.
- `audit_ui` on the files, with the theme. Read `unresolved` too: those values weren't checked.
- `audit_mobile_consistency` to compare screens.

## Check before you finish

Run it on a simulator or a phone if you can: a small one, a large one, dark mode, the largest text and VoiceOver or TalkBack. Say what you couldn't check. Code alone can't show that an app looks right or that it's accessible.

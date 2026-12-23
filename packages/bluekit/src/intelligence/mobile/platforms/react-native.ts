import { isNativeImport } from "../../design/audit/native.ts";
import type { Adapter } from "./index.ts";


/** Everything BlueKit knows about React Native as a tool. The design knowledge is in the other files. */
export const reactNative: Adapter = {
  id: "react-native", name: "React Native", supported: true,
  covers: "Expo and bare React Native, in JavaScript or TypeScript, with StyleSheet, inline styles, style arrays or NativeWind.",
  isNativeImport,
  facts: [
    "BlueKit's React components and blocks are HTML and CSS. They can't be imported into React Native. Use them as a reference for structure and wording.",
    "CSS files, CSS variables, hover, the DOM, WebGL scenes made for the browser, and libraries such as Framer Motion for the web don't work in native screens.",
    "Pressable doesn't tell screen readers that it's a button. Set accessibilityRole=\"button\".",
    "If there's no accessibilityLabel, React Native joins the words of the Text inside. An icon has no words.",
    "hitSlop makes a target larger, but never past the edges of its parent, and a neighbour on top still wins.",
    "Text scales with the person's setting unless allowFontScaling is false.",
    "React Native's own SafeAreaView is deprecated. Use react-native-safe-area-context, which Expo Router already includes.",
  ],
  incompatible: [
    { what: "CSS files, CSS Modules and CSS variables", use: "A theme object, with StyleSheet.create." },
    { what: "div, span, button and other HTML", use: "View, Text, Pressable and TextInput." },
    { what: "Hover", use: "The pressed state of Pressable, and android_ripple." },
    { what: "document, window and localStorage", use: "React Native's own modules, such as AppState and Linking, and a storage library the project already has." },
    { what: "CSS keyframes and transitions", use: "Animated, or Reanimated if the project has it." },
    { what: "BlueKit components, blocks, Motion and Bloom pieces", use: "Their structure, wording and states as a reference. Build the native version from the project's own components." },
  ],
};

import type { Parsed } from "./parse.ts";

const IMPORTS = /^(react-native|expo|nativewind|@react-navigation|@expo|@gorhom\/bottom-sheet|@shopify\/(flash-list|react-native-skia)|moti|lucide-react-native|phosphor-react-native)([-/]|$)/;
export const isNativeImport = (from: string) => IMPORTS.test(from) && !/^react-native-web$/.test(from);
const NATIVE_TAGS = new Set(["View", "Text", "Pressable", "TouchableOpacity", "ScrollView", "FlatList", "TextInput", "SafeAreaView", "TouchableHighlight", "SectionList", "StatusBar"]);
/** Whether a file is React Native. Imports decide. Without any, the names of the elements do. */
export function isNativeFile(file: Parsed): boolean {
  if (/\.web\.[jt]sx?$|(^|\/)\+html\.[jt]sx?$/.test(file.path)) return false; // These only run in a browser.
  const from = [...file.imports.values()];
  if (from.some(isNativeImport)) return true;
  if (from.some((f) => /^(react-dom|next(\/|$)|@radix-ui|framer-motion)/.test(f)) || file.elements.some((e) => e.native && !/^(svg|path|g)$/.test(e.name))) return false;
  return file.elements.some((e) => NATIVE_TAGS.has(e.name) && e.from === null && !file.components.some((c) => c.name === e.name));
}

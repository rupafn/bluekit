import type { Framework, Os } from "../types.ts";
import { android } from "./android.ts";
import { ios } from "./ios.ts";
import { reactNative } from "./react-native.ts";

export type PlatformFacts = {
  id: Os; name: string; unit: "pt" | "dp";
  target: { recommended: number; minimum: number; note: string };
  text: { body: number; minimum: number; scale: string; note: string };
  contrast: string; navigation: string[]; feel: string[]; settings: string[]; refs: string[];
};
/** To support another framework, write one of these, and an audit if its code can be read. Nothing else has to change. */
export type Adapter = {
  id: Framework; name: string; supported: boolean; covers: string;
  isNativeImport?: (from: string) => boolean;
  facts: string[]; incompatible: { what: string; use: string }[];
};
const later = (id: Framework, name: string): Adapter => ({ id, name, supported: false, covers: `BlueKit has no code advice or audit for ${name} yet. The principles, app types and screens still apply.`, facts: [], incompatible: [] });

export const platforms: Record<Os, PlatformFacts> = { ios, android };
export const adapters: Record<Framework, Adapter> = { "react-native": reactNative, swiftui: later("swiftui", "SwiftUI"), "jetpack-compose": later("jetpack-compose", "Jetpack Compose"), flutter: later("flutter", "Flutter") };
export { ios, android, reactNative };

const FRAMEWORKS: [RegExp, Framework][] = [[/react[\s-]?native|\bexpo\b|nativewind|\brn\b/i, "react-native"], [/swift\s?ui/i, "swiftui"], [/compose/i, "jetpack-compose"], [/flutter/i, "flutter"]];
export const findFramework = (text = ""): Framework | undefined => FRAMEWORKS.find(([test]) => test.test(text))?.[1];

/**
 * Whether someone means a native app. "mobile" alone stays with the web, because people also say it about small browser windows.
 * Returns null when it isn't one.
 */
export function readTarget({ platform, framework }: { platform?: string | string[]; framework?: string }): { os: Os[]; framework: Framework; adapter: Adapter; assumed: boolean } | null {
  const said = [platform ?? []].flat().join(" "), named = findFramework(`${framework ?? ""} ${said}`);
  const os = ([[/\b(ios|iphone|ipad)\b/i, "ios"], [/\bandroid\b/i, "android"]] as const).filter(([t]) => t.test(said)).map(([, id]) => id);
  if (!named && !os.length && !/\bnative\b|mobile app|phone app/i.test(said)) return null;
  if (!named && /\bweb|browser|responsive\b/i.test(said)) return null;
  const id = named ?? "react-native";
  return { os: os.length ? os : ["ios", "android"], framework: id, adapter: adapters[id], assumed: !named };
}

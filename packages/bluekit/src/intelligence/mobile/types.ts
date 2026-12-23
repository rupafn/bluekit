import type { Evidence } from "../design/types.ts";

export type Os = "ios" | "android";
export const BOTH: Os[] = ["ios", "android"];
/** Only React Native is built. The others are here so that the knowledge can be shared when their turn comes. */
export type Framework = "react-native" | "swiftui" | "jetpack-compose" | "flutter";

export type Topic = "typography" | "colour" | "spacing" | "layout" | "navigation" | "interaction" | "motion" | "accessibility" | "performance" | "states" | "emotion";
export const TOPICS: Record<Topic, string> = {
  typography: "Typography", colour: "Colour", spacing: "Spacing", layout: "Layout", navigation: "Navigation", interaction: "Touch and interaction",
  motion: "Motion", accessibility: "Accessibility", performance: "Performance", states: "States and edge cases", emotion: "How it makes people feel",
};
/** What it takes to know if an app gets this right. */
export type Proof = "code" | "device" | "people";
export const PROOF: Record<Proof, string> = { code: "Can be seen in the code.", device: "Needs a simulator, an emulator or a real device.", people: "Needs people to try it." };

/** One piece of advice. The idea holds on any framework. Only `how` belongs to one. */
export type Guide = {
  id: string; topic: Topic; title: string;
  advice: string; why: string;
  evidence: Evidence; platforms: Os[]; proof: Proof;
  avoid?: string;
  how?: Partial<Record<Framework, string>>;
  /** Reference ids. */
  refs?: string[];
  /** Audit rule ids. */
  rules?: string[];
  tags: string[];
};

export type MobileCategory = "thinking" | "seeing" | "using" | "touching" | "feeling" | "including";
export const MOBILE_CATEGORIES: Record<MobileCategory, string> = { thinking: "Thinking and deciding", seeing: "Seeing", using: "Using", touching: "Touching", feeling: "How it feels", including: "Including everyone" };

export type MobilePrinciple = {
  id: string; title: string; category: MobileCategory;
  explanation: string; rationale: string;
  platforms: Os[]; evidence: Evidence; references: string[];
  when: string[]; whenNot: string[];
  good: { note: string; code: string }; poor: { note: string; code: string };
  implementation: Partial<Record<Framework, string>>;
  exceptions: string[]; related: string[];
  /** Where it stops being true. */
  limits: string[];
  /** The shared principle this one applies to phones. Its research and limits come from there. */
  base?: string;
  rules: string[]; tags: string[];
};

/** What's known about the app. Everything is optional, and nothing is assumed when it's missing. */
export type MobileContext = {
  platform?: string | string[]; framework?: string;
  appType?: string; screenType?: string; objective?: string; audience?: string;
  personality?: string[]; aesthetic?: string; brandColor?: string;
  existingDesignTokens?: Record<string, unknown>; preserveBrand?: boolean;
  device?: "small-phone" | "phone" | "large-phone" | "tablet" | "foldable";
  accessibilityNeeds?: string[]; mode?: "light" | "dark" | "both";
  density?: "low" | "medium" | "high"; frequency?: "many-times-a-day" | "daily" | "weekly" | "rarely"; motion?: "none" | "little" | "some";
  checkAntiSlop?: boolean; checkAccessibility?: boolean; checkPerformance?: boolean;
  detail?: "concise" | "detailed";
};

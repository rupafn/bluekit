import { makePalette, type Colours, type PaletteInput, type Scheme } from "./colours.ts";
import { RADIUS, SPACING } from "./spacing.ts";
import { FONTS, recommendTypography, typeDirections, typeTokens, type Role, type TypeToken } from "./typography.ts";

export type NativeTheme = { light?: Partial<Colours> & Record<string, string>; dark?: Partial<Colours> & Record<string, string>; type: Record<string, TypeToken>; spacing: Record<string, number>; radius: Record<string, number> };
const key = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));
const obj = (o: Record<string, unknown>, pad = "  "): string => `{\n${Object.entries(o).map(([k, v]) => `${pad}${key(k)}: ${v && typeof v === "object" && !Array.isArray(v) ? `{ ${Object.entries(v).map(([a, b]) => `${key(a)}: ${JSON.stringify(b)}`).join(", ")} }` : JSON.stringify(v)},`).join("\n")}\n${pad.slice(2)}}`;

/** A theme file for React Native. It needs nothing but React Native itself. */
export function themeCode(theme: NativeTheme, language: "ts" | "js" = "ts") {
  const ts = language === "ts", modes = (["light", "dark"] as const).filter((m) => theme[m]);
  const as = ts ? " as const" : "", only = modes[0];
  return [
    `// Colours are named after their jobs. Change them here, and every screen follows.`,
    modes.length > 1 ? `import { useColorScheme } from "react-native";\n` : "",
    ...modes.map((m, i) => `export const ${m}${i && ts ? ": Colors" : ""} = ${obj(theme[m]!)};${i === 0 && ts ? `\nexport type Colors = { [Name in keyof typeof ${m}]: string };` : ""}`),
    `\n// Sizes at the normal text setting. Leave allowFontScaling on, so people can make them larger.`,
    `export const type = ${obj(theme.type)}${as};`,
    `\nexport const spacing = ${obj(theme.spacing)}${as};`, `export const radius = ${obj(theme.radius)}${as};`,
    `\n/** The colours for the phone's setting. If the app has its own setting, read that here. */`,
    `export const useColors = ()${ts ? ": Colors" : ""} => ${modes.length > 1 ? `(useColorScheme() === "dark" ? dark : light)` : only};`,
  ].filter(Boolean).join("\n") + "\n";
}

export type ThemeInput = Omit<PaletteInput, "brandColor"> & { brandColor?: string; appType?: string; personality?: string[]; aesthetic?: string; audience?: string; languages?: string[]; currentFont?: string; typeDirection?: string; corners?: "square" | "small" | "soft"; language?: "ts" | "js"; existingDesignTokens?: Record<string, unknown> };
const CORNERS = { square: { sm: 0, md: 2, lg: 4 }, small: { sm: 4, md: 8, lg: 14 }, soft: { sm: 6, md: 12, lg: 20 } };

export function generateMobileTheme(input: ThemeInput) {
  const have = Object.entries(input.existingDesignTokens ?? {}).filter(([, v]) => typeof v === "string" && /^#[\da-f]{3,8}$/i.test(v as string)) as [string, string][];
  const own = have.find(([k]) => /(^|[-_.])(primary|brand|accent|tint)$/i.test(k)) ?? have.find(([k]) => /primary|brand|accent|tint/i.test(k));
  const brandColor = input.brandColor ?? own?.[1];
  if (!brandColor) throw new Error("Give a brandColor, such as #3F5F4B, or the app's own tokens with a primary, brand or accent colour. BlueKit doesn't choose a brand colour for you, because it would be a guess.");
  const say = `${input.aesthetic ?? ""} ${(input.personality ?? []).join(" ")}`;
  const scheme: Scheme = input.scheme ?? (/bold|energetic|playful|lively/i.test(say) ? "split-complementary" : /natur|botanic|soft|gentle/i.test(say) ? "analogous" : /mono|quiet|luxur/i.test(say) ? "monochromatic" : "neutral");
  const palette = makePalette({ ...input, brandColor, scheme });
  const chosen = input.typeDirection ? typeDirections.find((d) => d.id === input.typeDirection) : undefined;
  if (input.typeDirection && !chosen) throw new Error(`There's no type direction called ${input.typeDirection}. There are ${typeDirections.map((d) => d.id).join(", ")}.`);
  const typography = recommendTypography({ ...input }), type: Record<Role, TypeToken> = chosen ? typeTokens(chosen) : typography.tokens;
  const theme: NativeTheme = { ...palette.colours, type, spacing: SPACING, radius: { ...RADIUS, ...CORNERS[input.corners ?? "small"] } };
  return {
    file: `theme.${input.language ?? "ts"}`, code: themeCode(theme, input.language), theme,
    palette: { brand: palette.brand, from: input.brandColor ? "The colour you gave" : `The app's own token ${own![0]}`, scheme: palette.scheme, whyThisScheme: input.scheme ? "You chose it." : "Based on the aesthetic and personality. Pass scheme to change it." },
    contrast: Object.fromEntries(Object.entries(palette.checks).map(([m, list]) => [m, { checked: list!.length, passed: list!.filter((c) => c.passes).length, lowest: [...list!].sort((a, b) => a.ratio / a.needs - b.ratio / b.needs).slice(0, 3) }])),
    typography: chosen ? { direction: { id: chosen.id, name: chosen.name, why: chosen.why, careful: chosen.careful }, fonts: [chosen.display, chosen.body].filter((x): x is string => Boolean(x)).map((x) => FONTS[x].name) } : { direction: typography.direction, fonts: typography.fonts, loading: typography.loading, alternatives: typography.alternatives },
    notes: palette.notes,
    use: ["If the app has a theme file already, copy the values into it and keep its names. Don't add a second one.", "In StyleSheet.create, use spacing, radius and type. Take colours from useColors inside the component, because they change.", "Contrast was worked out from these values. Check text over photos and see-through layers on a device."],
    note: "Plain React Native. It has no CSS variables and nothing to install, apart from fonts if you choose them.",
  };
}

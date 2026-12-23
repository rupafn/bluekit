import { g } from "./guides.ts";
const t = g("typography");
export const typographyGuides = [
  t("system-on-purpose", "The system font is a real choice", "Use it when reading, speed, many languages or a native feel matter most. Say that you chose it.", "It's already on the phone, covers many languages and follows every text setting.", "c code", { rn: "Leave fontFamily out.", refs: ["apple-typography"], tags: "system native font sf roboto" }),
  t("few-families", "One or two families", "One for everything, or one for titles and one for reading.", "Apple says that many typefaces hide what's important and make reading harder.", "c code", { refs: ["apple-typography"], rules: ["type-variety"], tags: "font family pair" }),
  t("body-size", "Body text at 16 or 17", "17 is Apple's default, and 16 is common on Android. Don't go under 11 on iOS or 12 on Android.", "These are the sizes the platforms are drawn around.", "c code", { refs: ["apple-accessibility", "android-accessibility"], rules: ["tiny-text"], tags: "size body small minimum" }),
  t("line-height", "Room between lines", "About 1.4 to 1.5 times the size for body text, and 1.15 to 1.25 for titles.", "Long lines and small text need more of it.", "c code", { rules: ["text-clipping"], tags: "line height leading" }),
  t("weights", "Two or three weights", "Regular for reading, and one stronger weight for titles and buttons. Avoid thin weights under 20.", "Apple says that thin weights need a larger size.", "c code", { refs: ["apple-accessibility"], rules: ["bold-everywhere"], tags: "weight bold thin" }),
  t("real-weights", "A file for each weight", "With a custom font, load a file for each weight you use, or a variable font.", "Android and iOS choose weights in different ways, and a missing one is faked or ignored.", "c device", { rn: "Give each weight its own family name, or list the files under one family in the expo-font plugin.", refs: ["expo-fonts"], tags: "font weight load android" }),
  t("tabular", "Figures that line up", "Use figures of equal width for timers, prices and tables.", "Otherwise the numbers jump while they change.", "c code", { rn: "fontVariant: [\"tabular-nums\"]. The font has to support it.", tags: "numbers tabular timer price" }),
  t("scaling-layouts", "Give text room to grow", "Use minHeight instead of height, and let rows wrap.", "At the largest sizes, text can be more than twice as tall.", "s device", { refs: ["apple-accessibility", "rn-text"], rules: ["font-scaling-off", "text-clipping"], tags: "dynamic type scale" }),
  t("languages", "Check the languages first", "Look up which scripts the font covers before you choose it.", "Letters it doesn't have come from another font, and the line looks broken.", "c code", { tags: "language script cyrillic arabic greek vietnamese" }),
];

/** Measured from the files in @expo-google-fonts on 2026-12-23: the size of the regular weight, equal-width figures, and scripts. All are under the SIL Open Font License 1.1. */
type Font = { name: string; kb: number; tabular: "always" | "option" | "no"; scripts: string[]; weights: string };
const f = (name: string, kb: number, tabular: Font["tabular"], scripts: string, weights: string): Font => ({ name, kb, tabular, scripts: ["Latin", ...scripts.split(" ").filter(Boolean)], weights });
export const FONTS: Record<string, Font> = {
  "newsreader": f("Newsreader", 114, "always", "Vietnamese", "200 to 800"), "hanken-grotesk": f("Hanken Grotesk", 65, "always", "Vietnamese", "100 to 900"),
  "ibm-plex-sans": f("IBM Plex Sans", 213, "always", "Cyrillic Greek Vietnamese", "100 to 700"), "ibm-plex-mono": f("IBM Plex Mono", 130, "always", "Cyrillic Vietnamese", "100 to 700"),
  "baloo-2": f("Baloo 2", 410, "option", "Vietnamese", "400 to 800"), "karla": f("Karla", 43, "option", "", "200 to 800"),
  "cormorant-garamond": f("Cormorant Garamond", 651, "option", "Cyrillic Greek Vietnamese", "300 to 700"), "alegreya-sans": f("Alegreya Sans", 240, "option", "Cyrillic Greek Vietnamese", "100 to 900"),
  "libre-franklin": f("Libre Franklin", 106, "no", "Cyrillic Greek Vietnamese", "100 to 900"), "commissioner": f("Commissioner", 161, "no", "Cyrillic Greek Vietnamese", "100 to 900"),
  "spectral": f("Spectral", 251, "always", "Cyrillic Vietnamese", "200 to 800"), "gilda-display": f("Gilda Display", 65, "always", "", "400 only"), "figtree": f("Figtree", 39, "option", "", "300 to 900"),
  "marcellus": f("Marcellus", 43, "no", "", "400 only"), "albert-sans": f("Albert Sans", 46, "no", "", "100 to 900"), "rethink-sans": f("Rethink Sans", 59, "always", "", "400 to 800"),
  "source-serif-4": f("Source Serif 4", 322, "always", "Cyrillic Greek Vietnamese", "200 to 900"), "public-sans": f("Public Sans", 59, "option", "Vietnamese", "100 to 900"),
  "red-hat-text": f("Red Hat Text", 51, "option", "", "300 to 700"), "atkinson-hyperlegible-next": f("Atkinson Hyperlegible Next", 47, "option", "", "200 to 800"),
  "lexend": f("Lexend", 77, "no", "Vietnamese", "100 to 900"), "andika": f("Andika", 632, "always", "Cyrillic Greek Vietnamese", "400 and 700"), "petrona": f("Petrona", 129, "option", "Vietnamese", "100 to 900"),
};
export type TypeDirection = { id: string; name: string; display: string | null; body: string | null; numeric?: string; why: string; suits: string; careful: string; scale: "compact" | "standard" | "roomy"; titleWeight: string; tags: string[] };
const d = (id: string, name: string, display: string | null, body: string | null, why: string, suits: string, careful: string, scale: TypeDirection["scale"], titleWeight: string, tags: string, numeric?: string): TypeDirection => ({ id, name, display, body, why, suits, careful, scale, titleWeight, tags: tags.split(" "), ...(numeric ? { numeric } : {}) });

/** Places to start. null means the platform's own font, chosen on purpose. */
export const typeDirections: TypeDirection[] = [
  d("editorial", "Editorial", "newsreader", "hanken-grotesk", "Newsreader was drawn for reading on screens. A plain sans keeps buttons and labels out of its way.", "Reading, journals and news.", "Keep the serif for titles and long text. Small serif labels get muddy.", "roomy", "500", "editorial reading journal news story article magazine writing"),
  d("technical", "Technical", "ibm-plex-sans", "ibm-plex-sans", "Its shapes keep similar letters apart, and its mono version shares them.", "Developer tools and settings with codes.", "Use the mono for values and code only.", "compact", "600", "technical developer code engineering tool data", "ibm-plex-mono"),
  d("playful", "Playful", "baloo-2", "karla", "Baloo 2 is round and heavy, so a title can carry the mood while Karla stays easy to read.", "Learning and play.", "Baloo 2 is a large file, 410 KB for one weight. Ship one.", "roomy", "700", "playful kids children fun game lively"),
  d("elegant", "Elegant", "cormorant-garamond", "alegreya-sans", "Fine, tall letters for a few large words. A warm sans for everything else.", "Events, beauty and hospitality.", "Cormorant is too thin under 24, and its file is 651 KB.", "roomy", "600", "elegant wedding event beauty refined graceful"),
  d("professional", "Professional", "libre-franklin", "libre-franklin", "A sturdy, plain family with many weights and wide language cover.", "Work, services and booking.", "It has no equal-width figures. Use the system font for tables of numbers.", "standard", "600", "professional business service corporate serious formal booking"),
  d("minimal", "Minimal", null, null, "The platform's own font disappears, so space and wording do the work. It loads nothing, and follows every setting.", "Utilities, and apps that should feel part of the phone.", "Without care for size and space it looks unfinished, not minimal.", "standard", "600", "minimal native simple clean utility calm quiet"),
  d("botanical", "Botanical", "spectral", "karla", "Spectral has thin, leaf-like ends to its strokes. Karla is plain and a little warm.", "Gardens, nature, tea and slow habits.", "One botanical thing is enough. If there are drawings, keep the type quiet.", "roomy", "500", "botanical garden nature plant organic herbal floral"),
  d("feminine", "Feminine", "gilda-display", "figtree", "Gilda Display has soft, open curves without decoration.", "Only when someone asks for this look.", "It has one weight, so use size for emphasis. Never choose it because of who the users are.", "standard", "400", "feminine soft graceful delicate romantic"),
  d("luxury", "Luxury", "marcellus", "albert-sans", "Letters based on Roman inscriptions. They need space more than size.", "Watches, perfume and hotels.", "One weight. Avoid gold, and avoid capitals with wide spacing.", "roomy", "400", "luxury premium jewellery perfume hotel couture"),
  d("friendly", "Friendly", "rethink-sans", "rethink-sans", "Open shapes and even figures. It's warm without being childish.", "Daily tools, habits and services for everyone.", "Latin only. Check your languages.", "standard", "600", "friendly warm approachable everyday habit helpful encouraging"),
  d("academic", "Academic", "source-serif-4", "public-sans", "A book face with wide language cover, and a neutral sans for the interface.", "Study, reference and research.", "The serif is 322 KB for one weight.", "standard", "600", "academic study research university reference education learning"),
  d("data", "Data", "red-hat-text", "red-hat-text", "Compact, with equal-width figures when you switch them on.", "Finance, health numbers and dashboards.", "Turn on tabular figures. They aren't the default.", "compact", "600", "data finance numbers dashboard analytics banking table metrics"),
  d("accessible", "Accessibility first", "atkinson-hyperlegible-next", "atkinson-hyperlegible-next", "Made with the Braille Institute, so letters that look alike are easier to tell apart.", "Older people, low vision and public services.", "A typeface helps less than size, contrast and scaling. Do those first. For early readers, look at Andika.", "roomy", "700", "accessible accessibility older low vision public legible dyslexia"),
];

export const ROLES = ["display", "screenTitle", "sectionTitle", "heading", "subheading", "body", "bodySmall", "label", "caption", "button", "numeric", "helperText"] as const;
export type Role = (typeof ROLES)[number];
export type TypeToken = { fontFamily?: string; fontSize: number; fontWeight: string; lineHeight: number; letterSpacing: number; fontVariant?: string[] };
const SIZES: Record<TypeDirection["scale"], Record<Role, number>> = {
  compact: { display: 34, screenTitle: 26, sectionTitle: 20, heading: 17, subheading: 15, body: 16, bodySmall: 14, label: 14, caption: 13, button: 16, numeric: 28, helperText: 13 },
  standard: { display: 38, screenTitle: 30, sectionTitle: 22, heading: 18, subheading: 16, body: 17, bodySmall: 15, label: 15, caption: 13, button: 17, numeric: 34, helperText: 14 },
  roomy: { display: 42, screenTitle: 32, sectionTitle: 24, heading: 20, subheading: 17, body: 18, bodySmall: 16, label: 16, caption: 14, button: 17, numeric: 38, helperText: 15 },
};
const TITLES: Role[] = ["display", "screenTitle", "sectionTitle"];
/** Type tokens for a direction. Every size keeps scaling with the person's setting. */
export function typeTokens(direction: TypeDirection): Record<Role, TypeToken> {
  const sizes = SIZES[direction.scale], mono = direction.numeric;
  return Object.fromEntries(ROLES.map((role) => {
    const title = TITLES.includes(role), size = sizes[role], strong = ["heading", "button", "label", "subheading"].includes(role);
    const font = role === "numeric" && mono ? mono : title ? direction.display : direction.body, only = font ? FONTS[font].weights.includes("only") : false;
    const weight = only ? "400" : title ? direction.titleWeight : role === "numeric" ? "500" : strong ? (font && FONTS[font].weights === "400 and 700" ? "700" : "600") : "400";
    return [role, { ...(font ? { fontFamily: FONTS[font].name } : {}), fontSize: size, fontWeight: weight, lineHeight: Math.round(size * (title || role === "numeric" ? 1.2 : role === "heading" || role === "button" || role === "subheading" || role === "label" ? 1.3 : 1.45)), letterSpacing: title && size >= 30 && !["marcellus", "cormorant-garamond"].includes(font ?? "") ? -0.3 : 0, ...(role === "numeric" ? { fontVariant: ["tabular-nums"] } : {}) }];
  })) as Record<Role, TypeToken>;
}

export type TypographyInput = { appType?: string; personality?: string[]; aesthetic?: string; audience?: string; languages?: string[]; density?: "low" | "medium" | "high"; offline?: boolean; currentFont?: string; preserveBrand?: boolean };
const SCRIPTS: [RegExp, string][] = [[/russian|ukrain|bulgar|serb|cyrillic|kazakh/i, "Cyrillic"], [/greek/i, "Greek"], [/vietnam/i, "Vietnamese"], [/arab|urdu|persian|farsi/i, "Arabic"], [/hebrew/i, "Hebrew"], [/chinese|mandarin|cantonese/i, "Chinese"], [/japan/i, "Japanese"], [/korea/i, "Korean"], [/hindi|marathi|nepali|sanskrit|devanagari/i, "Devanagari"], [/bengali|bangla/i, "Bengali"], [/thai/i, "Thai"], [/tamil/i, "Tamil"]];
const covers = (dir: TypeDirection, needed: string[]) => [dir.display, dir.body].every((font) => !font || needed.every((n) => FONTS[font].scripts.includes(n)));

export function recommendTypography(input: TypographyInput) {
  const { appType = "", personality = [], aesthetic = "", audience = "", languages = [], density, currentFont, preserveBrand } = input;
  const say = `${aesthetic} ${personality.join(" ")}`.toLowerCase(), about = `${appType}`.toLowerCase(), needed = [...new Set(languages.flatMap((l) => SCRIPTS.filter(([r]) => r.test(l)).map(([, s]) => s)))];
  const asked = /feminine/i.test(say);
  const rank = typeDirections.filter((dir) => dir.id !== "feminine" || asked).map((dir) => {
    let points = dir.tags.reduce((n, tag) => n + (say.includes(tag) ? 4 : 0) + (about.includes(tag) ? 1.5 : 0), 0);
    if (/older|elder|low vision|dyslex|accessib/i.test(audience) && dir.id === "accessible") points += 6;
    if (/child|kid|toddler|pupil/i.test(audience) && dir.id === "playful") points += 3;
    if (density === "high" && dir.scale === "compact") points += 1; if (density === "low" && dir.scale === "roomy") points += 1;
    if (!covers(dir, needed)) points -= 20;
    if (dir.id === "minimal") points += 0.5 + (needed.length ? 1 : 0);
    return { dir, points };
  }).sort((a, b) => b.points - a.points);
  const pick = preserveBrand && currentFont ? null : rank[0].dir, shape = pick ?? rank[0].dir;
  const files = [...new Set([shape.display, shape.body, shape.numeric].filter((x): x is string => Boolean(x)))];
  const tokens = typeTokens(shape);
  if (!pick) for (const role of ROLES) tokens[role].fontFamily = currentFont;
  return {
    direction: pick ? { id: pick.id, name: pick.name, why: pick.why, suits: pick.suits, careful: pick.careful } : { id: "kept", name: `Keep ${currentFont}`, why: "It belongs to the brand, so only the sizes and spacing are suggested here.", suits: "This app.", careful: "Check that it has the weights and languages you need." },
    fonts: pick ? (files.length ? files.map((id) => ({ family: FONTS[id].name, licence: "SIL Open Font License 1.1", package: `@expo-google-fonts/${id}`, regularKB: FONTS[id].kb, weights: FONTS[id].weights, scripts: FONTS[id].scripts, equalWidthFigures: FONTS[id].tabular })) : [{ family: "The platform's own font", licence: "Part of the system", package: null, regularKB: 0, weights: "All", scripts: ["Everything the phone supports"], equalWidthFigures: "option" }]) : [],
    tokens,
    alternatives: rank.filter(({ dir, points }) => dir !== shape && points > -10).slice(0, 3).map(({ dir }) => ({ id: dir.id, name: dir.name, fonts: [dir.display, dir.body].map((x) => (x ? FONTS[x].name : "System font")).filter((x, at, all) => all.indexOf(x) === at), why: dir.suits })),
    loading: pick && files.length ? "Embed the files with the expo-font config plugin, so they're there when the app starts and work offline. In a bare app, link them natively." : "Nothing to load.",
    languages: needed.length ? { needed, covered: covers(shape, needed), note: covers(shape, needed) ? "The files cover these scripts." : "No direction here covers all of these, so test how the phone fills the gaps, or use a Noto family." } : { needed: [], covered: true, note: "Tell BlueKit the languages if there are any besides English." },
    scaling: "Leave allowFontScaling on. These sizes are the ones at the normal setting.",
    evidence: "preference" as const, note: "Which typeface fits is a judgement. File sizes, figures and scripts were measured from the font files on 2026-12-23.",
  };
}

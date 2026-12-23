import { aesthetics, findAesthetic, type Aesthetic } from "../bloom/aesthetics.ts";
import { ratio } from "./colours.ts";
import { SPACING } from "./spacing.ts";
import { themeCode } from "./theme.ts";
import { typeDirections, typeTokens } from "./typography.ts";

/** "concept" means that BlueKit describes it, and doesn't have a native version to install. */
export type BloomIdea = { id: string; name: string; for: string; status: "concept"; web: string | null; build: string; accessible: string; still: string; cost: string; careful: string; tags: string[] };
const b = (id: string, name: string, job: string, web: string | null, build: string, accessible: string, still: string, cost: string, careful: string): BloomIdea => ({ id, name, for: job, status: "concept", web, build, accessible, still, cost, careful, tags: `${id.replace(/-/g, " ")} ${job.toLowerCase()}`.split(/\W+/) });
export const bloomIdeas: BloomIdea[] = [
  b("botanical-checkbox", "Botanical checkbox", "Ticking off a task", "botanical-checkbox", "A Pressable with the whole row as its target. Draw an empty bud and an open flower with react-native-svg, and fade or scale from one to the other.", "accessibilityRole=\"checkbox\" and accessibilityState={{ checked }}. The label is the task's name.", "Swap the drawings.", "Light. Two small drawings for each row.", "The open and closed states have to differ in shape, not only in colour."),
  b("growing-garden", "Growing garden", "Showing progress over days or tasks", "growing-garden", "One drawing for each stage of a plant. Choose the stage from the number of things done.", "One summary for the whole picture, such as “4 of 6 plants in flower”. Hide the parts.", "Show the present stage.", "Medium. Keep it under about 12 plants, and draw it once.", "A plant never wilts because of a day off."),
  b("flower-progress", "Flower progress", "A small count, such as five sessions", null, "One petal for each part, up to about eight. Fill petals with react-native-svg.", "accessibilityRole=\"progressbar\" with a value and words.", "Show the filled petals.", "Light.", "Use a plain bar for percentages. Nobody can read 37% from petals."),
  b("embroidery-progress", "Embroidered progress bar", "A task with many steps", "embroidery-progress", "A row of short stitches drawn as one dashed Path. Change strokeDasharray as it grows.", "accessibilityRole=\"progressbar\", with the numbers next to it.", "Jump to the new length.", "Light, as one path.", "Keep the stitches larger than 4 points."),
  b("tea-timer", "Tea timer", "A focus session", null, "A cup whose level falls. Work out the level from the start time, and update it once a second.", "accessibilityRole=\"timer\". Announce the start, the halfway point and the end, not each second.", "Show the time in numbers. Let the level change in steps.", "Light, if it updates once a second.", "The time in numbers comes first. The cup is extra."),
  b("handwritten-accent", "Handwritten accent", "One note or signature", "handwritten-underline", "A Path traced from your own writing, or a script font for one short line.", "Put the words in accessibilityLabel if they're drawn.", "Show the finished line.", "Light.", "One on a screen, and never for something people need to read."),
  b("journal-calendar", "Journal calendar", "Choosing a day, or looking back", "journal-date-picker", "A FlatList with seven columns. Mark days with a small stamp and keep each day at 44 points or more.", "Each day is a button with its full date and what's on it.", "Nothing moves.", "Light. Load one month at a time.", "On small phones, 7 columns of 44 points need 308 points plus margins."),
  b("quiet-success", "Quiet success", "Finishing something", null, "One petal, stamp or line that appears once in 200 to 400 ms, next to the words.", "The words say it. Hide the drawing from screen readers.", "Show it finished.", "Light.", "Only for things that took effort."),
  b("own-illustrations", "Your own drawings", "An empty screen, an opening or a cover", null, "SVG for clean line drawings, and PNG or WebP for painted ones. See the notes on assets.", "Describe it if it tells people something. Hide it if it's decoration.", "They're still already.", "Depends on the file. Check it on an older phone.", "Use only drawings you own or have a licence for."),
];

export const ASSETS = {
  fromProcreate: ["Draw at least three times larger than it will be shown.", "Turn off the background layer, and export a PNG with transparency.", "For line drawings, trace the PNG into paths, then remove points until the drawing starts to change.", "Keep the original file. Work on a copy."],
  formats: [
    { format: "SVG, with react-native-svg", use: "Line drawings and flat shapes. Sharp at any size, and can take the theme's colours.", limit: "Aim for under 20 KB and 100 paths for each drawing. That's a rule of thumb, so measure it." },
    { format: "PNG or WebP", use: "Paint, pencil and paper textures.", limit: "Export 1x, 2x and 3x, named flower.png, flower@2x.png and flower@3x.png. React Native picks the right one." },
    { format: "Lottie", use: "A drawing that a designer has animated.", limit: "It adds a library. Ask first." },
  ],
  dark: "Check each drawing on the dark background. Dark ink disappears there, so give it a light version or a paper shape behind it.",
};

const plain = (v: string) => v.split(",")[0].replaceAll('"', "").trim();
/** A Bloom aesthetic as React Native values. Only the colours and shapes carry over, because the rest is CSS. */
export function bloomNativeTheme(id: string) {
  const a = findAesthetic(id);
  if (!a) throw new Error(`There's no aesthetic called ${id}. There are ${aesthetics.map((x) => x.id).join(", ")}.`);
  const colours = (v: Aesthetic["light"]) => ({ background: v["--bloom-paper"], surface: v["--bloom-surface"], text: v["--bloom-ink"], textSecondary: v["--bloom-soft"], divider: v["--bloom-line"], primary: v["--bloom-accent"], onPrimary: v["--bloom-on-accent"], error: v["--bloom-bad"], petal: v["--bloom-petal"], petalDeep: v["--bloom-petal-deep"], leaf: v["--bloom-leaf"], stem: v["--bloom-stem"], wash: v["--bloom-wash"] });
  const radius = parseInt(a.light["--bloom-radius"], 10) || 0, type = typeTokens(typeDirections.find((d) => d.id === "botanical")!), display = plain(a.light["--bloom-display"]), body = plain(a.light["--bloom-body"]);
  for (const [role, t] of Object.entries(type)) t.fontFamily = ["display", "screenTitle", "sectionTitle"].includes(role) ? display : body;
  const light = colours(a.light), dark = a.dark ? colours(a.dark) : undefined;
  const theme = { ...(a.id === "midnight-feminine" ? { dark: light } : { light, ...(dark ? { dark } : {}) }), type, spacing: SPACING, radius: { none: 0, sm: Math.min(radius, 4), md: radius, lg: radius, full: 999 } };
  return { aesthetic: { id: a.id, name: a.name, signature: a.signature, modes: a.modes, edges: a.edges, illustration: a.illustration, motion: a.motion, leaveOut: a.leaveOut }, fonts: { display, body, note: "Check each font's package and licence before you add it." }, theme, code: themeCode(theme), contrast: { text: Math.floor(ratio(light.text, light.background) * 10) / 10, button: Math.floor(ratio(light.onPrimary, light.primary) * 10) / 10 } };
}
const ASKED = /bloom|feminine|botanical|floral|flower|garden|romantic|coquette|porcelain|vintage|journal|editorial|patisserie|quiet luxury|embroider|petal/i, GENDER = /\b(wom[ae]n|girls?|ladies|lady|female|mothers?|moms?|mums?|gender)\b/i;
export function recommendMobileBloom({ request, aesthetic, limit = 3 }: { request: string; aesthetic?: string; limit?: number }) {
  if (!request.trim() && !aesthetic) throw new Error("Say what the person asked for, in their words.");
  const said = request.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), look = findAesthetic(aesthetic) ?? aesthetics.find((a) => said.includes(a.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
  const chosen = Boolean(look) || ASKED.test(request), guessed = !chosen && GENDER.test(request);
  const ranked = bloomIdeas.map((idea) => ({ idea, points: idea.tags.filter((t) => t.length > 3 && said.includes(t)).length })).sort((x, y) => y.points - x.points);
  return {
    verdict: guessed ? "ask first" : chosen ? "yes, in one place" : "only if they want it",
    advice: guessed ? "Nobody asked for this look. Don't choose it because of someone's gender. Use the app's own style, or ask." : chosen ? "Set the colours and type first, and build the screen so it works without decoration. Then add one drawn piece where something is finished or grows." : "Bloom is a choice of style. Offer it, and keep the app's own look if they don't want it.",
    status: "BlueKit has no native Bloom components. Its Bloom pieces are for the web and can't be imported. What follows describes how to build one from the app's own parts.",
    ideas: guessed ? [] : (ranked[0].points ? ranked.filter((r) => r.points) : ranked.filter((r) => ["botanical-checkbox", "flower-progress", "quiet-success"].includes(r.idea.id))).slice(0, limit).map(({ idea }) => { const { tags, ...rest } = idea; void tags; return rest; }),
    ...(look && !guessed ? { look: bloomNativeTheme(look.id) } : { aesthetics: aesthetics.map((a) => ({ id: a.id, name: a.name, about: a.about })) }),
    assets: ASSETS,
    rules: ["Feminine doesn't mean pink, childish or full of flowers. Porcelain and Quiet Luxury are neither.", "One drawn piece on a screen. The rest is type, colour and space.", "It has to say the same thing with movement switched off, and to a screen reader.", "Leave decoration out of payment, medicine, sign-in and errors."],
  };
}

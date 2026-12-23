// Advice for BlueKit Bloom: finding pieces, choosing an aesthetic, and knowing when to leave decoration out.
import { bloomCategories, bloomFacts as bloom } from "../../bloom-index.ts";
import { motionCode, motionImport } from "../../motion-code.ts";
import type { MotionFact } from "../../types.ts";
import { motionContexts, type Room } from "../design/motion.ts";
import { score, toSet, words } from "../design/match.ts";
import { aestheticCss, aesthetics, findAesthetic, type Aesthetic } from "./aesthetics.ts";
export { aestheticCss, aesthetics, aestheticTokens, findAesthetic, type Aesthetic } from "./aesthetics.ts";

const strong = new Map(bloom.map((b) => [b.id, new Set(words(`${b.title} ${b.tags.join(" ")}`))])), title = new Map(bloom.map((b) => [b.id, new Set(words(b.title))])), weak = new Map(bloom.map((b) => [b.id, new Set(words(`${b.about} ${b.uses.join(" ")}`))]));
/** Words that say something about Bloom as a whole and nothing about one piece. */
const GENERIC = new Set(words("bloom soft pretty beautiful elegant delicate nice subtle component effect animation interaction interactive website landing homepage using decoration add show user"));
const weight = (word: string) => Math.log(1 + bloom.length / Math.max(1, bloom.filter((b) => strong.get(b.id)!.has(word) || weak.get(b.id)!.has(word)).length));

export type BloomSearch = { query?: string; kind?: string; aesthetic?: string; trigger?: string; performance?: string };
export function searchBloom({ query = "", kind, aesthetic, trigger, performance }: BloomSearch) {
  const look = aesthetic ? findAesthetic(aesthetic) : undefined, wanted = [...new Set(words(query))].filter((w) => !GENERIC.has(w)), asked = words(query).length > 0;
  if (aesthetic && !look) throw new Error(`There's no aesthetic called ${aesthetic}. There are ${aesthetics.map((a) => a.id).join(", ")}.`);
  return bloom.filter((b) => (!kind || b.category === kind) && (!look || b.aesthetics!.includes(look.id)) && (!trigger || b.triggers.includes(trigger)) && (!performance || b.performance === performance))
    .map((item) => ({ item, points: wanted.reduce((sum, w) => sum + (title.get(item.id)!.has(w) ? 2.2 : strong.get(item.id)!.has(w) ? 1.5 : weak.get(item.id)!.has(w) ? 0.6 : 0) * weight(w), 0) }))
    .filter(({ points }) => !asked || points > 0.9).sort((a, b) => b.points - a.points);
}

/** Pages where people are in the middle of something that matters. */
const TASK = toSet("checkout payment login register password error settings admin medicine dose tax legal bill");
/** Working controls that are fine on such a page, because they're plain to use. */
const CALM = new Set(["journal-date-picker", "botanical-checkbox", "ribbon-toggle", "embroidery-progress", "bloom-bookmark-tabs"]);
const GENDER = /\b(wom[ae]n|girls?|ladies|lady|female|she|her|mothers?|moms?|mums?|sisters?|girlfriend|wife|gender)\b/i, ASKED = /\bbloom\b|feminine|botanical|floral|romantic|coquette|delicate|whimsical/i;
const install = (id: string) => `Call get_motion_component with id ${id} for its files, or run npx shadcn@latest add "https://bluekit.dev/r/${id}.json".`;

export type BloomRequest = { request: string; productType?: string; pageType?: string; aesthetic?: string; alreadyUsed?: string[]; darkMode?: boolean; limit?: number };
export function recommendBloom({ request, productType = "", pageType = "", aesthetic, alreadyUsed = [], darkMode, limit = 4 }: BloomRequest) {
  if (!request.trim()) throw new Error("Say what the person asked for, in their words.");
  const all = `${request} ${productType} ${pageType}`, wanted = toSet(request, productType, pageType), plain = ` ${request.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")} `;
  const named = findAesthetic(aesthetic) ?? [...aesthetics].sort((a, b) => b.id.split("-").length - a.id.split("-").length).find((a) => [a.id.replaceAll("-", " "), ...(a.id === "french-patisserie" ? ["patisserie"] : a.id === "vintage-journal" ? ["vintage journal"] : [])].some((w) => plain.includes(` ${w}`)));
  if (aesthetic && !findAesthetic(aesthetic)) throw new Error(`There's no aesthetic called ${aesthetic}. There are ${aesthetics.map((a) => a.id).join(", ")}.`);
  // The name of an aesthetic says how it should look, and not which piece it needs.
  const rest = named ? request.replace(new RegExp(named.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(" ").join("[\\s-]+"), "i"), " ") : request, page = /\b(build|design|create|make|style|redesign)\b.*\b(page|site|website|dashboard|portfolio|app|shop|store|blog|screen)\b/i.test(request);
  const says = (b: MotionFact) => plain.includes(b.title.toLowerCase());
  const near = searchBloom({ query: rest }).filter(({ points }, _, list) => points >= 2.6 && points >= list[0].points * 0.42), found = near.filter(({ item }) => !page || says(item));
  // Naming a piece, an aesthetic or Bloom is a choice. Being a woman, or making something for women, isn't.
  const chosen = Boolean(named) || ASKED.test(request) || bloom.some((b) => plain.includes(b.title.toLowerCase()));
  const guessed = !chosen && GENDER.test(all);

  const ranked = aesthetics.map((a) => ({ a, points: score(wanted, a.tags).points })).sort((x, y) => y.points - x.points);
  const look: Aesthetic = named ?? (ranked[0].points ? ranked[0].a : aesthetics[0]), others = ranked.filter(({ a, points }) => a !== look && points > 0).slice(0, 2).map(({ a }) => ({ id: a.id, name: a.name, about: a.about }));
  const context = motionContexts.map((c) => ({ c, points: score(toSet(productType || request, pageType), c.tags).points })).sort((x, y) => y.points - x.points)[0];
  const task = [...toSet(request, pageType, productType)].some((w) => TASK.has(w)), room: Room = task ? "little" : context.points ? (context.c.room === "little" && chosen && context.c.id === "admin" ? "some" : context.c.room) : "some";

  const pool = new Map<string, { why: string; points: number; asked: boolean }>();
  for (const { item, points } of found) pool.set(item.id, { why: item.about, points: 20 + points, asked: true });
  for (const { item, points } of near) if (!pool.has(item.id) && item.aesthetics!.includes(look.id)) pool.set(item.id, { why: item.about, points: 3.5 + Math.min(3, points), asked: false });
  if (page || !found.length) for (const [i, [id, why]] of look.components.entries()) if (!pool.has(id)) pool.set(id, { why, points: 8 - i, asked: false });
  const cautions: string[] = [], most = room === "little" ? 2 : look.id === "quiet-luxury" ? Math.min(3, limit) : limit;
  const picks = [...pool].map(([id, p]) => ({ item: bloom.find((b) => b.id === id)! as MotionFact, ...p })).filter(({ item, asked }) => {
    if (room !== "little" || CALM.has(item.id)) return true;
    if (asked) cautions.push(`${item.title} was asked for, so it's here. Keep it away from the task itself, and show it once.`);
    return asked;
  }).sort((a, b) => b.points - a.points).slice(0, guessed ? 0 : page || !found.length ? Math.max(most, Math.min(found.length, limit)) : Math.min(2, limit));
  const showy = picks.filter(({ item }) => item.category === "motion").length;
  if (showy > 1) cautions.push("Show one decorative moment in each view. Spread these over the site, or choose one.");
  if (alreadyUsed.length) cautions.push(`The project already uses ${alreadyUsed.join(", ")}. Keep to the same aesthetic, and don't add a second decorative piece to a view that has one.`);
  if (darkMode && !look.dark && look.id !== "midnight-feminine") cautions.push(`${look.name} has no dark version. ${look.modes}`);
  if (/subtle|quiet|restrain|calm/i.test(request)) cautions.push("They asked for something subtle. Use one decorative piece on the whole page, and let it move once.");

  return {
    verdict: guessed ? "ask first" : !chosen ? "only if they want it" : room === "little" ? "mostly plain" : "yes",
    advice: guessed ? "Nobody asked for this look. Don't choose it because of someone's gender. Use the product's own style, or ask what they'd like." : !chosen ? "Bloom is a choice of style. Suggest it, and use the project's own look if they don't want it." : room === "little" ? "People are doing something that needs care here. Use the aesthetic's type, colours and spacing, and leave the decoration out." : "Set the variables first, build the page with real content, then add the decorative piece last.",
    basedOn: { aesthetic: named ? "Named in the request" : ranked[0].points ? "Closest to the product" : "A safe start, because nothing pointed to one", product: context.points ? context.c.name : "Not recognised" },
    aesthetic: { id: look.id, name: look.name, signature: look.signature, modes: look.modes, type: look.type, spacing: look.spacing, edges: look.edges, surfaces: look.surfaces, illustration: look.illustration, motion: look.motion }, otherAesthetics: named ? [] : others,
    ...(guessed ? {} : { css: aestheticCss(look) }),
    components: picks.map(({ item, why, asked }) => ({ id: item.id, name: item.name, title: item.title, asked, why, use: `${motionImport(item.id, item.name)}\n\n${motionCode(item, item.demo)}`, install: install(item.id), performance: item.performance, reducedMotion: item.reduced, notFor: item.avoid })),
    leaveOut: look.leaveOut, cautions,
    keepConsistent: ["Set the variables in one place, on :root or the page's wrapper. Every Bloom component reads them.", "Use one aesthetic for the whole project. Record its name in the project's notes for agents.", "Plain BlueKit components can take the same colours, corners and fonts through styles.", "Before adding a piece, check which ones the project already has."],
    check: ["Run audit_ui on the files you changed.", "Try the page with a keyboard, at 375 pixels wide, and with reduced motion.", "Load only the fonts named here."],
  };
}
/** One aesthetic as an agent needs it. */
export function aestheticBrief(a: Aesthetic) {
  const { light, dark, tags, ...rest } = a; void light; void dark; void tags;
  return { ...rest, css: aestheticCss(a), use: "Put the variables on :root, or on one wrapper to change only a part. Bloom components follow them. For your own elements, use the same names.", alsoFits: bloom.filter((b) => b.aesthetics!.includes(a.id) && !a.components.some(([id]) => id === b.id)).map((b) => b.id) };
}
/** Bloom pieces, as other tools list them. */
export const bloomEntry = (b: MotionFact) => ({ id: b.id, name: b.name, kind: "bloom", note: b.about, about: bloomCategories[b.category].about });

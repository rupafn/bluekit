// Advice for BlueKit's blocks: finding one, and planning a page or a task with them.
import { blockCategories, blockFacts as blocks } from "../../blocks-index.ts";
import type { MotionFact } from "../../types.ts";
import { palettes } from "../bloom/palettes.ts";
import { score, toSet, words } from "../design/match.ts";

const title = new Map(blocks.map((b) => [b.id, new Set(words(`${b.title} ${b.id.replaceAll("-", " ")}`))])), strong = new Map(blocks.map((b) => [b.id, new Set(words(`${b.tags.join(" ")} ${b.category}`))])), weak = new Map(blocks.map((b) => [b.id, new Set(words(`${b.about} ${b.uses.join(" ")}`))]));
/** Words that say how something should look or work, and nothing about which block it is. */
const GENERIC = new Set(words("bluekit block blocks section component responsive functional matching brand colours simple modern clean nice existing project add need react free page form bloom use themed floral flower flowers botanical feminine soft elegant preserve"));
const weight = (word: string) => Math.log(1 + blocks.length / Math.max(1, blocks.filter((b) => title.get(b.id)!.has(word) || strong.get(b.id)!.has(word) || weak.get(b.id)!.has(word)).length));
/** Bloom blocks have a drawn look. People have to ask for that, or for one of its colours, or name one of the blocks that only Bloom has. */
const FLORAL = /\bbloom(s|ing)?\b|floral|flowers?\b|botanical|feminine|whimsical|stationery|paper planner|pressed|petals?|\bgarden\b/i, SOFT = /\bsoft\b|elegant|romantic|editorial|delicate/i;
const coloured = (text: string) => { const plain = text.toLowerCase(); return palettes.find((p) => new RegExp(`\\b${p.id}\\b`).test(plain)); };
export const wantsBloom = (text: string) => FLORAL.test(text) || Boolean(coloured(text));
/** The Bloom block that does the same job as a plain one. */
const DRESSED: Record<string, string> = { "newsletter-subscription": "bloom-newsletter", "contact-form": "bloom-contact-form", "daily-task-list": "bloom-task-garden" };

export type BlockSearch = { query?: string; category?: string; collection?: string };
export function searchBlocks({ query = "", category, collection }: BlockSearch) {
  if (category && !blockCategories[category]) throw new Error(`There's no category called ${category}. There are ${Object.keys(blockCategories).join(", ")}.`);
  const wanted = [...new Set(words(query))].filter((w) => !GENERIC.has(w)), asked = words(query).length > 0, floral = wantsBloom(query) || SOFT.test(query);
  return blocks.filter((b) => (!category || b.category === category) && (!collection || (b.collection ?? "plain") === collection))
    .map((item) => ({ item, points: wanted.reduce((sum, w) => sum + (title.get(item.id)!.has(w) ? 2.4 : strong.get(item.id)!.has(w) ? 1.5 : weak.get(item.id)!.has(w) ? 0.4 : 0) * weight(w), 0) * (!item.collection ? 1 : floral ? 1.7 : 0.62) }))
    .filter(({ points }) => !asked || points > 1.1).sort((a, b) => b.points - a.points);
}
export const blockEntry = (b: MotionFact) => ({ id: b.id, name: b.name, kind: "block", note: b.about, about: `A whole section, ready to connect. ${blockCategories[b.category].about}` });

/** Pages people often ask for, with the blocks that suit them in the order they'd be on the page. */
const PAGES: { name: string; test: RegExp; blocks: string[]; also?: [RegExp, string][]; note: string }[] = [
  { name: "Sign-in pages", test: /\bauth(entication)?\b|sign[\s-]?in and|log[\s-]?in and|account pages/i, blocks: ["login-form", "registration-form", "forgot-password"], note: "Give each its own page, and link them to each other with loginHref, registerHref and forgotHref." },
  { name: "Settings", test: /^(?!.*(notif|alert|profile|avatar)).*\bsettings\b|\bpreferences page\b|account page/i, blocks: ["profile-settings", "notification-preferences"], note: "Each has its own save button, so put them on separate pages or tabs." },
  { name: "Dashboard", test: /\bdashboard\b|admin (home|page)|analytics page/i, blocks: ["statistics-overview", "progress-overview"], note: "Start with the numbers people act on. Leave out progress if there's no target." },
  { name: "Pricing page", test: /pricing page|prices page|plans page/i, blocks: ["responsive-navbar", "pricing-comparison", "faq-section", "footer"], note: "Answer what people ask before they pay, right under the plans." },
  { name: "Shop", test: /\b(build|create|make|design|start|launch)\b.*\b(shop|store|storefront|e-?commerce)\b/i, blocks: ["responsive-navbar", "product-card", "cart-summary", "footer"], note: "Repeat the product card in your own grid. The cart needs a page or a drawer." },
  { name: "Assistant", test: /\b(chat|assistant|chatbot|copilot)\b.*\b(page|screen|app|interface|ui|feature)\b|\bai chat\b/i, blocks: ["chat-messages", "ai-prompt-input"], note: "Put the prompt under the messages, and keep it in view." },
  { name: "Portfolio", test: /\b(build|create|make|design|start)\b.*\bportfolio\b|personal (site|website|page)/i, blocks: ["bloom-developer-intro", "bloom-project-showcase", "bloom-career-timeline", "bloom-contact-form"], also: [[/newsletter|letters/i, "bloom-newsletter"]], note: "Give them all the same palette, and set decoration to minimal on all but the first, so the page has one drawing that stands out." },
  { name: "Planner", test: /planner|wellbeing|self[\s-]?care|productivity (app|page|dashboard)/i, blocks: ["bloom-task-garden", "bloom-focus-timer", "bloom-habit-tracker"], also: [[/journal|gratitude/i, "bloom-gratitude-journal"], [/read|book/i, "bloom-reading-progress"]], note: "One of them can have the garden. Set decoration to minimal on the others." },
  { name: "Landing page", test: /landing|home ?page|marketing (site|page)|product site|\bwebsite\b/i, blocks: ["responsive-navbar", "hero-section", "faq-section", "footer"], also: [[/pric|plan|subscription/i, "pricing-comparison"], [/newsletter|email list|waitlist/i, "newsletter-subscription"], [/contact/i, "contact-form"]], note: "Between the first screen and the questions, show what your product does with your own layout. Blocks alone make a page that looks like any other." },
];
export const installBlock = (id: string) => ({ shadcn: `npx shadcn@latest add "https://bluekit.dev/r/${id}.json"`, agent: `Call get_block with the id ${id}.` });

const KEEP = /brand|(my|our|existing|own|same|preserve|keep) (existing |own |brand )*colou?rs|preserve|match/i;
const BRAND = "Leave palette out. Bloom blocks then follow the page's --bloom- variables: set --bloom-paper, --bloom-ink, --bloom-accent and --bloom-petal to the project's colours. For one block, pass paper, ink and primary. Petals can take a tint of the main colour.";

export type BlockRequest = { request: string; productType?: string; alreadyHas?: string[]; limit?: number };
/** Which blocks suit what someone asked for. It says so when none does. */
export function recommendBlocks({ request, productType = "", alreadyHas = [], limit = 4 }: BlockRequest) {
  if (!request.trim()) throw new Error("Say what the person asked for, in their words.");
  const palette = coloured(request), floral = wantsBloom(request), has = new Set(alreadyHas.map((h) => h.toLowerCase().replace(/\s+/g, "-"))), named = blocks.filter((b) => request.toLowerCase().includes(b.title.toLowerCase()));
  // "A login and sign-up page" asks for two things. Each part is looked up on its own.
  const parts = request.split(/,|;|\.|\band\b|\bplus\b|\bwith\b/i).filter((p) => words(p).some((w) => !GENERIC.has(w)));
  const best = parts.flatMap((part) => { const found = searchBlocks({ query: floral ? `${part} bloom` : part }); return found.filter(({ points }) => points >= 4.2 && points >= found[0].points * 0.85).slice(0, 1); });
  const page = PAGES.find((p) => p.test.test(request)), whole = page && (named.length < 2) && (/\b(page|pages|site|website|dashboard|shop|store|app|screen|flow|settings|portfolio|planner)\b/i.test(request) || !best.length);
  const ids = [...new Set([...named.map((b) => b.id), ...(whole ? [] : best.map(({ item }) => item.id)), ...(whole ? [...page.blocks, ...(page.also ?? []).filter(([test]) => test.test(request)).map(([, id]) => id)] : [])])].map((id) => (floral ? (DRESSED[id] ?? id) : id));
  const picked = [...new Set(ids)].filter((id) => !has.has(id)).slice(0, whole ? Math.max(limit, 7) : limit).map((id) => blocks.find((b) => b.id === id)!);
  const topics = toSet(request, productType);
  // They asked for the look, and not for a section.
  if (!picked.length && floral && !ids.length) return { verdict: "Bloom, but which section?", reason: "They named the look, and not what it's for. Ask which section they need, or look at the page they have.", blocks: [], bloomBlocks: blocks.filter((b) => b.collection).map((b) => ({ id: b.id, about: b.about })), look: BRAND, next: "Call recommend_blocks again with the section, or recommend_bloom for single components." };
  if (!picked.length) return { verdict: "no block fits", reason: ids.length ? "The project already has the blocks that would suit this." : "BlueKit has no block for this.", blocks: [], next: "Call recommend_components, and build the section from single components. search_blocks with no words lists every block." };
  return {
    verdict: picked.length === 1 ? "one block fits" : whole ? `a plan: ${page.name.toLowerCase()}` : "these blocks fit",
    blocks: picked.map((b) => ({ id: b.id, name: b.title, about: b.about, category: b.category, why: b.principles![0].how, matched: score(topics, b.tags).hits.slice(0, 4), builtFrom: b.components, youProvide: b.needs, install: installBlock(b.id), ...(b.collection ? { collection: "bloom", settings: { ...(palette ? { palette: palette.id } : {}), ...(/simple|minimal|professional|subtle/i.test(request) ? { decoration: "minimal" } : {}) }, drawings: b.art } : {}), alternatives: b.alternatives })),
    ...(whole ? { together: page.note } : {}),
    look: /brand|colou?r|match|theme|style/i.test(request) || floral ? "Find the project's own colours first. Pass them to get_block as settings: primary, accent, paper, ink and corners. Text and lines adjust to the background. For every block at once, set --block-primary and the others on :root." : "Blocks are black and white until you give them the project's colours. Pass primary, accent, paper, ink and corners as settings.",
    ...(picked.some((b) => b.collection) ? { bloom: { colours: palette ? `${palette.name}: pass palette="${palette.id}".` : KEEP.test(request) ? BRAND : `Let the person choose one of ${palettes.map((p) => p.id).join(", ")}, or leave palette out to follow the page.`, drawings: "decoration can be none, minimal, balanced or expressive. One block on a page can have a lot. Give the others minimal.", ...(floral ? {} : { note: "These have hand-drawn plants. If that doesn't suit the product, pass decoration=\"none\", and they're plain." }) } } : {}),
    keep: "If the project already has a header, a button or a form that works, keep it and use its style. Don't add a second one.",
    next: `Call get_block${picked.length > 1 ? " once for each, and pass have so shared files come only once" : ` with the id ${picked[0].id}`}.`,
  };
}

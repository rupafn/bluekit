// Advice for BlueKit's blocks: finding one, and planning a page or a task with them.
import { blockCategories, blockFacts as blocks } from "../../blocks-index.ts";
import type { MotionFact } from "../../types.ts";
import { score, toSet, words } from "../design/match.ts";

const title = new Map(blocks.map((b) => [b.id, new Set(words(`${b.title} ${b.id.replaceAll("-", " ")}`))])), strong = new Map(blocks.map((b) => [b.id, new Set(words(`${b.tags.join(" ")} ${b.category}`))])), weak = new Map(blocks.map((b) => [b.id, new Set(words(`${b.about} ${b.uses.join(" ")}`))]));
/** Words that say how something should look or work, and nothing about which block it is. */
const GENERIC = new Set(words("bluekit block blocks section component responsive functional matching brand colours simple modern clean nice existing project add need react free page form"));
const weight = (word: string) => Math.log(1 + blocks.length / Math.max(1, blocks.filter((b) => title.get(b.id)!.has(word) || strong.get(b.id)!.has(word) || weak.get(b.id)!.has(word)).length));
/** The Bloom block has a drawn, floral look. People have to ask for that. */
const FLORAL = /\bbloom\b|floral|flower|botanical/i;

export type BlockSearch = { query?: string; category?: string };
export function searchBlocks({ query = "", category }: BlockSearch) {
  if (category && !blockCategories[category]) throw new Error(`There's no category called ${category}. There are ${Object.keys(blockCategories).join(", ")}.`);
  const wanted = [...new Set(words(query))].filter((w) => !GENERIC.has(w)), asked = words(query).length > 0, floral = FLORAL.test(query);
  return blocks.filter((b) => !category || b.category === category)
    .map((item) => ({ item, points: wanted.reduce((sum, w) => sum + (title.get(item.id)!.has(w) ? 2.4 : strong.get(item.id)!.has(w) ? 1.5 : weak.get(item.id)!.has(w) ? 0.4 : 0) * weight(w), 0) * (item.category !== "bloom" ? 1 : floral ? 1.6 : 0.6) }))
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
  { name: "Landing page", test: /landing|home ?page|marketing (site|page)|product site|\bwebsite\b/i, blocks: ["responsive-navbar", "hero-section", "faq-section", "footer"], also: [[/pric|plan|subscription/i, "pricing-comparison"], [/newsletter|email list|waitlist/i, "newsletter-subscription"], [/contact/i, "contact-form"]], note: "Between the first screen and the questions, show what your product does with your own layout. Blocks alone make a page that looks like any other." },
];
export const installBlock = (id: string) => ({ shadcn: `npx shadcn@latest add "https://bluekit.dev/r/${id}.json"`, agent: `Call get_block with the id ${id}.` });

export type BlockRequest = { request: string; productType?: string; alreadyHas?: string[]; limit?: number };
/** Which blocks suit what someone asked for. It says so when none does. */
export function recommendBlocks({ request, productType = "", alreadyHas = [], limit = 4 }: BlockRequest) {
  if (!request.trim()) throw new Error("Say what the person asked for, in their words.");
  const floral = FLORAL.test(request), has = new Set(alreadyHas.map((h) => h.toLowerCase().replace(/\s+/g, "-"))), named = blocks.filter((b) => request.toLowerCase().includes(b.title.toLowerCase()));
  // "A login and sign-up page" asks for two things. Each part is looked up on its own.
  const parts = request.split(/,|;|\.|\band\b|\bplus\b|\bwith\b/i).filter((p) => words(p).some((w) => !GENERIC.has(w)));
  const best = parts.flatMap((part) => { const found = searchBlocks({ query: part }); return found.filter(({ points }) => points >= 3.6 && points >= found[0].points * 0.85).slice(0, 1); });
  const page = PAGES.find((p) => p.test.test(request)), whole = page && (named.length < 2) && (/\b(page|pages|site|website|dashboard|shop|store|app|screen|flow|settings)\b/i.test(request) || !best.length);
  const ids = [...new Set([...named.map((b) => b.id), ...(whole ? [] : best.map(({ item }) => item.id)), ...(whole ? [...page.blocks, ...(page.also ?? []).filter(([test]) => test.test(request)).map(([, id]) => id)] : [])])].map((id) => (floral && id === "newsletter-subscription" ? "floral-newsletter" : id));
  const picked = [...new Set(ids)].filter((id) => !has.has(id)).slice(0, whole ? Math.max(limit, 7) : limit).map((id) => blocks.find((b) => b.id === id)!);
  const topics = toSet(request, productType);
  if (!picked.length) return { verdict: "no block fits", reason: ids.length ? "The project already has the blocks that would suit this." : "BlueKit has no block for this.", blocks: [], next: "Call recommend_components, and build the section from single components. search_blocks with no words lists every block." };
  return {
    verdict: picked.length === 1 ? "one block fits" : whole ? `a plan: ${page.name.toLowerCase()}` : "these blocks fit",
    blocks: picked.map((b) => ({ id: b.id, name: b.title, about: b.about, category: b.category, why: b.principles![0].how, matched: score(topics, b.tags).hits.slice(0, 4), builtFrom: b.components, youProvide: b.needs, install: installBlock(b.id), alternatives: b.alternatives })),
    ...(whole ? { together: page.note } : {}),
    look: /brand|colou?r|match|theme|style/i.test(request) || floral ? "Find the project's own colours first. Pass them to get_block as settings: primary, accent, paper, ink and corners. Text and lines adjust to the background. For every block at once, set --block-primary and the others on :root." : "Blocks are black and white until you give them the project's colours. Pass primary, accent, paper, ink and corners as settings.",
    ...(floral ? { bloom: "The floral block takes a palette: rose, blue, yellow or mixed. For the rest of the page, call recommend_bloom." } : {}),
    keep: "If the project already has a header, a button or a form that works, keep it and use its style. Don't add a second one.",
    next: `Call get_block${picked.length > 1 ? " once for each, and pass have so shared files come only once" : ` with the id ${picked[0].id}`}.`,
  };
}

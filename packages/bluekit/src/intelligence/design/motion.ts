import { motionCategories, motionFacts as motion } from "../../motion-index.ts";
import { motionCode, motionImport } from "../../motion-code.ts";
import type { MotionFact as MotionItem } from "../../types.ts";
import { score, toSet, words } from "./match.ts";

/** How much movement a kind of product can carry. */
export type Room = "little" | "some" | "plenty";
type Context = { id: string; name: string; tags: string[]; room: Room; why: string; picks: [id: string, why: string][]; avoid: string[] };

/** From most to least particular. The first that fits decides. */
export const motionContexts: Context[] = [
  { id: "finance", name: "Finance", tags: ["finance", "money", "invoice", "payment", "tax", "insurance", "investment", "payroll", "ledger", "fintech"], room: "little", why: "People check amounts and act on them. Movement that isn't an answer to something they did makes the page feel less sure of itself.",
    picks: [["pop-reveal", "Marks the moment a payment has gone through. Set bounce to 0.1 or less."]], avoid: ["Moving backgrounds.", "Numbers that count up, because people read a wrong amount on the way.", "Celebrating when money leaves an account."] },
  { id: "health", name: "Healthcare", tags: ["health", "medicine", "therapy", "prescription", "symptom", "care", "patient", "nursing"], room: "little", why: "People may be worried, unwell or dizzy. Movement can distract, and for some people it causes nausea.",
    picks: [["pop-reveal", "Confirms that something was booked or sent. Set bounce to 0."]], avoid: ["Anything that moves all the time.", "Parallax and large movement across the screen.", "Playful effects next to serious information."] },
  { id: "luxury", name: "Luxury and beauty", tags: ["luxury", "perfume", "jewellery", "jewelry", "watch", "beauty", "cosmetic", "couture", "premium", "spa", "hotel"], room: "plenty", why: "The page is part of the product. One slow, well-made movement says more than many quick ones.",
    picks: [["liquid-reveal", "One slow entrance for the name or the product."], ["masked-text-reveal", "Large type that arrives with some weight."], ["image-displacement", "Glass over a product photo, kept low."], ["image-reveal", "Opens photos like a curtain."]], avoid: ["Bouncing.", "More than one showpiece on a page.", "Anything that delays seeing the price."] },
  { id: "portfolio", name: "Portfolio", tags: ["portfolio", "photographer", "photography", "personal", "designer", "artist", "freelance", "cv", "resume", "about"], room: "plenty", why: "Visitors came to see how you think. One personal idea is remembered longer than a page of effects.",
    picks: [["cursor-portrait", "Shows there's a person behind the work."], ["image-trail", "Lets people meet the pictures before they choose one."], ["masked-text-reveal", "A confident opening line."], ["cursor-follower", "Says what a click will do on large pictures."]], avoid: ["Hiding the work behind an intro.", "A different effect in every section."] },
  { id: "culture", name: "Music, film and events", tags: ["music", "album", "festival", "concert", "film", "exhibition", "museum", "gallery", "event", "theatre", "art", "game"], room: "plenty", why: "The mood is the message, and people visit once or twice. Strong movement fits if the date and tickets are easy to find.",
    picks: [["fluid-background", "A slow surface for a cover or a title."], ["cursor-spotlight", "Suits something seen in the dark."], ["blur-reveal", "A cinematic title."], ["noise-background", "Film grain, so quiet you feel it more than see it."]], avoid: ["Movement behind dates, prices and small text.", "Flashing."] },
  { id: "ecommerce", name: "Online shop", tags: ["ecommerce", "product", "cart", "fashion", "catalog", "buy", "marketplace"], room: "some", why: "The product should move people, not the page. Nothing should stand between them and the price.",
    picks: [["tilt-image", "Gives one product some depth."], ["image-reveal", "Opens the main photo. Leave it out of long lists."], ["scroll-reveal", "Brings in products a row at a time, once."]], avoid: ["Effects on every product in a list.", "Anything on the checkout page except feedback."] },
  { id: "admin", name: "Dashboards and internal tools", tags: ["dashboard", "admin", "crm", "internal", "report", "metric", "monitoring", "inventory", "backoffice", "table"], room: "little", why: "People see this page many times a day. An entrance that's pleasant once is a delay the twentieth time.",
    picks: [["scroll-reveal", "A short fade for panels on the first load. Use distance 8 and duration 0.25."], ["pop-reveal", "Feedback when something is saved. Set bounce to 0.1 and scale to 0.9."]], avoid: ["Moving backgrounds.", "Movement when data refreshes.", "Effects that need a pointer over a table."] },
  { id: "saas", name: "Web software", tags: ["saas", "software", "productivity", "task", "tool", "project", "workspace", "app", "startup", "b2b"], room: "some", why: "The marketing page can show some character. Inside the product, movement should only explain what changed.",
    picks: [["scroll-reveal", "Brings in features as people reach them. Keep the distance short."], ["magnetic-button", "Draws the eye to the one main button on the landing page."], ["scroll-scale", "Grows a screenshot to full size."], ["interactive-grid", "A quiet background for a building or planning tool."]], avoid: ["Decorative movement inside the product.", "Particle networks, unless the product is about networks."] },
  { id: "developer", name: "Developer tools", tags: ["developer", "code", "documentation", "docs", "terminal", "deploy", "infrastructure", "open source", "library"], room: "some", why: "People come with a question and leave when they have the answer. Keep movement on the landing page and out of the docs.",
    picks: [["text-scramble", "A small technical detail for one line."], ["particle-logo", "A launch moment for the mark."], ["interactive-grid", "A background that feels like a drawing board."]], avoid: ["Movement in documentation.", "Typing out commands people want to copy."] },
  { id: "education", name: "Education", tags: ["education", "quiz", "teacher", "training", "kids", "children", "homework", "class"], room: "some", why: "Movement can reward or explain, but it also pulls attention away from reading.",
    picks: [["pop-reveal", "Marks a right answer or a finished step."], ["cursor-eyes", "A friendly face for an empty page."], ["logo-draw", "Draws a diagram in the order it should be understood."]], avoid: ["Anything that moves beside text people are reading.", "Rewards bigger than the learning."] },
  { id: "editorial", name: "Reading and publishing", tags: ["blog", "article", "news", "magazine", "editorial", "newsletter", "story", "book"], room: "some", why: "People came to read. Movement belongs at the start and between parts, never beside the text.",
    picks: [["masked-text-reveal", "One headline at the top."], ["parallax-image", "A wide picture between chapters."], ["scroll-text-highlight", "One statement that deserves a slower read."]], avoid: ["Fading in every paragraph.", "Anything that moves while people read."] },
  { id: "booking", name: "Local services and booking", tags: ["booking", "restaurant", "travel", "studio", "salon", "reservation", "venue", "cafe", "ticket"], room: "some", why: "People want times, prices and a button. A little atmosphere at the top is welcome, if the answer is just below it.",
    picks: [["image-reveal", "Opens one photo of the place."], ["magnetic-button", "For the booking button."], ["sticky-stack", "Explains how it works in a few steps."]], avoid: ["An intro before the opening hours.", "Movement inside the booking form."] },
];
/** Pages where people are in the middle of something. */
const TASK = ["checkout", "form", "settings", "login", "register", "password", "error"];
const GENERIC = new Set("animation animate effect motion movement interactive subtle sophisticated elegant nice cool beautiful smooth modern simple small gentle calm recommend suggest something some home homepage website site landing hero section".split(" ").flatMap(words));
const CALM = toSet("subtle gentle calm restrained quiet minimal understated light simple");
/** Lower settings for people who ask for something quiet. */
const QUIET: Record<string, Record<string, unknown>> = {
  "water-ripple": { intensity: 0.32, radius: 0.22, rain: false }, "liquid-reveal": { intensity: 0.4, waveHeight: 0.28 }, "pop-reveal": { bounce: 0.1, scale: 0.9, duration: 0.35 }, "scroll-reveal": { distance: 10, duration: 0.35, stagger: 0.04 }, "text-reveal": { distance: 12, stagger: 0.03, duration: 0.5 }, "tilt-image": { tilt: 5 }, "tilt-card": { tilt: 6, glare: 0.2 }, "magnetic-button": { strength: 0.18 },
  "wave-text": { amplitude: 4, speed: 0.5, tilt: 0 }, "fluid-background": { speed: 0.5, shine: 0.2 }, "aurora-background": { speed: 0.5, intensity: 0.4 }, "dot-wave": { amplitude: 14, speed: 0.6 }, "image-displacement": { intensity: 0.35 }, "liquid-distortion": { intensity: 0.4 }, "liquid-text": { intensity: 0.28 }, "particle-field": { speed: 0.5, density: 0.6 }, "floating-image": { range: 8, rotate: 1 }, "parallax-image": { strength: 0.15 }, "perspective-image": { strength: 2.5 }, "interactive-grid": { strength: 9 }, "noise-background": { intensity: 0.2 },
};
const ALWAYS = new Set(motion.filter((m) => m.triggers.includes("auto")).map((m) => m.id));

const bag = (m: MotionItem) => new Set(words([m.title, m.about, m.tags.join(" "), m.uses.join(" ")].join(" ")));
const bags = new Map(motion.map((m) => [m.id, bag(m)]));
const titles = new Map(motion.map((m) => [m.id, new Set(words(m.title))]));
const strong = new Map(motion.map((m) => [m.id, new Set(words(`${m.title} ${m.tags.join(" ")}`))]));
/** Words that only a few animations share say the most. */
const weight = (word: string) => Math.log(1 + motion.length / Math.max(1, motion.filter((m) => bags.get(m.id)!.has(word)).length));
const SAY: Record<string, string> = { text: "text", headline: "heading", title: "heading", typography: "heading", mouse: "cursor", pointer: "cursor", rise: "emerge", rising: "emerge", surface: "emerge", emerging: "emerge", follows: "follow", following: "follow", company: "logo", brand: "logo", face: "portrait", dots: "particle", cta: "button" };
const said = (text: string) => [...new Set(words(text).flatMap((w) => [w, ...(SAY[w] ? [SAY[w]] : [])]))];

/** Finds animations by plain words. */
export function searchMotion({ query = "", category, performance, trigger }: { query?: string; category?: string; performance?: string; trigger?: string }) {
  const wanted = said(query);
  return motion.filter((m) => (!category || m.category === category || m.also === category) && (!performance || m.performance === performance) && (!trigger || m.triggers.includes(trigger)))
    .map((item) => ({ item, points: wanted.reduce((sum, w) => sum + (titles.get(item.id)!.has(w) ? 2.1 : strong.get(item.id)!.has(w) ? 1.6 : bags.get(item.id)!.has(w) ? 0.7 : 0) * weight(w) * (GENERIC.has(w) ? 0.15 : 1), 0) }))
    .filter(({ points }) => !wanted.length || points > 0.9).sort((a, b) => b.points - a.points);
}

const install = (m: MotionItem) => `Call get_motion_component with id ${m.id} for the files. ${m.dependencies.join(" and ")} is all it needs, plus ${m.shared.map((s) => `${s}.tsx`).join(", ")}, which comes with it.`;
const example = (m: MotionItem, values: Record<string, unknown>) => `${motionImport(m.id, m.name)}\n\n${motionCode(m, values)}`;

export type MotionRequest = { request: string; productType?: string; pageType?: string; audience?: string; tone?: string[]; brand?: string; performanceBudget?: "low" | "medium" | "high"; device?: "any" | "phone" | "desktop"; alreadyMoving?: string[]; limit?: number };
/** Picks animations for a purpose, or says that none are needed. */
export function recommendMotion({ request, productType = "", pageType = "", audience = "", tone = [], brand = "", performanceBudget = "medium", device = "any", alreadyMoving = [], limit = 3 }: MotionRequest) {
  if (!request.trim() && !productType.trim()) throw new Error("Say what you want to animate, or what the product is.");
  const about = toSet(request, productType, pageType), place = toSet(pageType, request), quiet = [...toSet(request, tone.join(" "), brand)].some((w) => CALM.has(w));
  // What the person says the product is counts for more than a word that happens to be in the request.
  const rank = (text: Set<string>) => motionContexts.map((c) => ({ c, points: score(text, c.tags).points })).sort((a, b) => b.points - a.points);
  const direct = rank(toSet(productType))[0], general = rank(about)[0], context = direct.points ? direct.c : general.points ? general.c : null;
  const busy = TASK.some((t) => place.has(words(t)[0] ?? t)), landing = /landing|marketing|home ?page|hero|launch/i.test(`${request} ${pageType}`);
  const sensitive = /child|kid|elder|older|patient|vestibular|migraine|epilep|anxi|dyslex|adhd|autis/i.test(`${audience} ${request}`);
  let room: Room = context?.room ?? "some";
  if (busy) room = "little"; else if (landing && room === "little" && context?.id === "admin") room = "some";

  const matches = searchMotion({ query: request }), named = matches.filter(({ item, points }) => points >= 2.4 && points >= (matches[0]?.points ?? 0) * 0.55);
  // Asking for a named thing is a choice. A general request leaves the choice to what suits the product.
  const clear = named.length > 0 && !/\b(recommend|suggest|which|what|ideas?)\b/i.test(request);
  const pool = new Map<string, { points: number; why: string }>();
  for (const { item, points } of named) pool.set(item.id, { points: points * (clear ? 1 : 0.5), why: `Fits what you asked for: ${item.about[0].toLowerCase()}${item.about.slice(1)}` });
  for (const [i, [id, why]] of (context?.picks ?? []).entries()) { const now = pool.get(id); pool.set(id, { points: (now?.points ?? 0) + (clear ? 0.9 : 3.4) - i * 0.25, why: now && clear ? `${now.why} ${why}` : why }); }
  if (busy && !clear) { pool.clear(); pool.set("pop-reveal", { points: 1, why: "Confirms that something was sent or saved. Set bounce to 0.1 or less." }); }
  if (!context && !pool.size) pool.set("scroll-reveal", { points: 1, why: "A quiet entrance that suits most pages." });

  const cautions: string[] = [], list = [...pool].map(([id, entry]) => ({ item: motion.find((m) => m.id === id)!, ...entry })).filter(({ item }) => {
    const asked = clear && named.some((n) => n.item.id === item.id);
    if (performanceBudget === "low" && item.performance === "high") { if (asked) cautions.push(`${item.name} is heavy for a low budget. Load it only on fast devices, or choose something lighter.`); return asked; }
    if (device === "phone" && !item.triggers.some((t) => ["touch", "auto", "view", "mount", "scroll", "click"].includes(t))) { if (asked) cautions.push(`${item.name} does nothing on phones, because there's no pointer. People see the normal version.`); return asked; }
    if ((room === "little" || sensitive) && ALWAYS.has(item.id) && !context?.picks.some(([p]) => p === item.id)) { if (asked) cautions.push(`${item.name} moves all the time, which doesn't suit ${busy ? "a page where people are in the middle of something" : sensitive ? "people who can be sensitive to movement" : (context?.name ?? "this").toLowerCase()}. If you still want it, keep it away from the task and add a pause button.`); return asked; }
    return true;
  }).sort((a, b) => b.points - a.points).slice(0, Math.max(1, limit));

  const none = !list.length;
  const calmer = quiet || room === "little" || sensitive;
  if (alreadyMoving.length) cautions.push(`The page already has ${alreadyMoving.join(", ")}. Add this only if one of those goes, or people won't know where to look.`);
  if (list.some(({ item }) => item.performance === "high")) cautions.push("Use one WebGL effect on a page.");
  if (clear && room === "little") cautions.push(`${busy ? "People are in the middle of something on this page" : context!.why} So use it once, away from the task.`);
  return {
    verdict: none ? "none" : room === "little" ? "restrained" : room === "plenty" ? "one showpiece" : "a little",
    advice: none ? "No animation is needed here. Clear feedback for what people do is enough." : room === "little" ? "Keep movement for feedback: something saved, sent or failed. Leave the rest still." : room === "plenty" ? "Choose one showpiece, and keep everything else quiet." : "One or two quiet movements are enough. Each should have a reason.",
    basedOn: { product: context?.name ?? "Not recognised, so this uses general advice", taskPage: busy, quiet: calmer, performanceBudget, device },
    recommended: list.map(({ item, why }) => {
      const settings = { ...item.demo, ...(calmer ? QUIET[item.id] : {}) };
      return { id: item.id, name: item.name, category: motionCategories[item.category].title, why, example: example(item, settings), ...(calmer && QUIET[item.id] ? { quieterSettings: QUIET[item.id] } : {}), install: install(item), dependencies: item.dependencies, options: item.controls.map((c) => c.prop).filter((c) => c !== "fontSize"),
        performance: { level: item.performance, drawnWith: item.rendering, notes: item.speed }, accessibility: item.access, reducedMotion: item.reduced, phones: item.mobile, dont: item.avoid };
    }),
    avoid: context?.avoid ?? ["Movement on every section.", "Moving backgrounds behind text people read."], cautions,
    why: context?.why ?? "Movement should show where something came from, what changed or what to look at. If it does none of these, leave it out.",
    rules: ["Nothing should delay reading or clicking.", "Everything has to make sense with movement turned off.", "Things that move by themselves for more than five seconds need a way to pause them (WCAG 2.2.2)."],
    note: "These are design judgements for this kind of product, not proven rules. Show the person the choice before adding a showpiece.",
  };
}
/** Which products an animation suits, and which it doesn't. */
export const motionFit = (id: string) => {
  const suits = motionContexts.filter((c) => c.picks.some(([p]) => p === id)).map((c) => ({ name: c.name, why: c.picks.find(([p]) => p === id)![1] }));
  const heavy = ALWAYS.has(id) || motion.find((m) => m.id === id)?.performance === "high";
  return { suits, careful: motionContexts.filter((c) => c.room === "little" && !c.picks.some(([p]) => p === id)).map((c) => c.name), always: heavy };
};
/** One line for a design direction. */
export function motionAdvice(about: string) {
  const { verdict, advice, avoid } = recommendMotion({ request: about, limit: 1 });
  return { amount: verdict, advice, avoid: avoid.slice(0, 2), next: "Call recommend_motion only if the person wants animation, or the page has one moment that deserves it." };
}

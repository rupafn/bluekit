import { motionAdvice } from "./motion.ts";
import { kinds } from "../../catalog.ts";
import { score, toSet } from "./match.ts";

type Density = "low" | "medium" | "high";
type Product = {
  id: string; name: string; tags: string[]; density: Density;
  direction: string; why: string; type: string; color: string; spacing: string; layout: string;
  interaction: string[]; avoid: string[]; components: string[]; principles: string[];
};
/** One entry for each kind of product. They differ on purpose: a clinic and a code editor shouldn't look alike. */
export const products: Product[] = [
  { id: "finance", name: "Finance", tags: ["finance", "money", "invoice", "payment", "tax", "insurance", "investment", "payroll", "accounts", "ledger"], density: "high",
    direction: "Precise and quiet. The numbers are the design.", why: "People check amounts and compare rows. Anything decorative gets in the way of spotting a mistake.",
    type: "One plain family with tabular numerals. Small steps between sizes, and weight for totals only.", color: "Neutral, with one accent for actions. Keep red and green for loss and gain, and add a sign or a word.", spacing: "Tight rows of about 40px. More space between groups than inside them.", layout: "Tables and lines before cards. Totals at the top or the end of a column, where people look for them.",
    interaction: ["Show the exact amount and the account before money moves.", "Keep filters and sorting when people come back.", "Show dates and currencies in full where they could be confused."], avoid: ["Rounded numbers without saying so.", "Charts with no scale or period.", "Celebrating when money leaves an account."], components: ["table", "stat", "select", "date-field", "badge", "confirm-dialog", "pagination"], principles: ["continuity", "error-prevention", "cognitive-load"] },
  { id: "productivity", name: "Productivity", tags: ["productivity", "task", "habit", "calendar", "notes", "planner", "goal", "focus", "routine", "time tracking", "project"], density: "medium",
    direction: "Calm and direct. Today's work comes first, and the tool stays out of the way.", why: "People open it many times a day, often tired or in a hurry. Every extra choice has a cost.",
    type: "A readable size for tasks, with quiet dates and notes. Page headings stay small.", color: "Soft neutrals and one colour for what's active. Don't make overdue things shout.", spacing: "Comfortable rows with a large area to tick. Clear gaps between today and later.", layout: "One main list. Details open beside it or under it, without losing the list.",
    interaction: ["Add a task with one field and Enter.", "Offer undo after ticking or deleting.", "Show progress honestly, without streak pressure."], avoid: ["A wall of numbers above the tasks.", "Badges on every row.", "Guilt in reminders."], components: ["list", "checkbox", "input", "progress", "tabs", "empty-state", "menu"], principles: ["progressive-disclosure", "goal-gradient", "fitts-law"] },
  { id: "ecommerce", name: "Online shop", tags: ["ecommerce", "product", "cart", "checkout", "buy", "marketplace", "fashion", "catalog"], density: "medium",
    direction: "The product fills the page, and the price is never in doubt.", why: "People decide from photos, price and delivery. Trust comes from clear facts, not from claims.",
    type: "A clear size for names and prices. Descriptions in a comfortable reading size.", color: "A quiet background, so the products bring the colour. One strong colour for Add to cart.", spacing: "Generous around photos, and tight between name, price and options.", layout: "Large photos on one side, and choices and price on the other. On phones, keep the buy button in reach.",
    interaction: ["Show the total with delivery before payment.", "Show which sizes are sold out, and don't hide them.", "Keep the cart when people sign in."], avoid: ["Countdown timers that aren't real.", "Extras already added to the cart.", "Text on top of product photos."], components: ["carousel", "card", "radio-group", "number-field", "drawer", "steps", "rating"], principles: ["visual-hierarchy", "choice-architecture", "jakobs-law"] },
  { id: "developer", name: "Developer tool", tags: ["developer", "code", "documentation", "docs", "terminal", "deploy", "logs", "database", "infrastructure", "library", "open source"], density: "high",
    direction: "Compact and exact. It reads like good reference material.", why: "People arrive with a precise question, copy something and leave. They trust detail and distrust sales talk.",
    type: "A plain family for text and a monospace for code only. Text around 15 to 16px, and a narrow scale.", color: "Neutral, in both light and dark. One accent for links and focus. Colour in code only where it helps reading.", spacing: "Compact controls. Real space around code.", layout: "Navigation on the left, content in the middle, and sections of the page on the right.",
    interaction: ["Everything works from the keyboard.", "Copy buttons on commands.", "Links to sections, so people can share them.", "Show the raw error, with what to do."], avoid: ["Marketing claims above the docs.", "Screenshots of code.", "Hiding errors behind a friendly message."], components: ["side-nav", "code-block", "tabs", "command-menu", "key-hint", "table", "accordion"], principles: ["progressive-disclosure", "recognition-over-recall", "aria-practices"] },
  { id: "health", name: "Healthcare", tags: ["health", "medicine", "appointment", "wellbeing", "therapy", "prescription", "symptom", "care", "nursing", "fitness"], density: "low",
    direction: "Plain, steady and easy to read. It reassures by being clear.", why: "People may be worried, unwell or helping someone else. A misread instruction can do harm.",
    type: "Larger text, about 17 to 18px, with strong contrast and short lines.", color: "Few colours, with high contrast. Keep red for real danger, and always say it in words.", spacing: "Roomy, with large targets. One question at a time for anything important.", layout: "One column. What to do next is always visible.",
    interaction: ["Repeat back important choices before they're sent.", "Explain medical words where they appear.", "Save as people go, so nothing is lost."], avoid: ["Jargon without an explanation.", "Playful messages about serious things.", "Colour as the only sign of a result."], components: ["input", "radio-group", "date-field", "steps", "alert", "confirm-dialog", "timeline"], principles: ["error-prevention", "wcag", "cognitive-load"] },
  { id: "education", name: "Education", tags: ["education", "quiz", "teacher", "training", "tutorial", "kids", "children", "homework", "exam", "class"], density: "low",
    direction: "Clear and warm, one idea at a time.", why: "Attention belongs to the material. The interface should say where people are and what's next.",
    type: "A very readable family, with a line of 60 to 70 characters. A large size for young readers.", color: "A small palette with clear jobs, such as one colour for each subject.", spacing: "Room around each step or question.", layout: "One activity in the middle, with progress and navigation at the edge.",
    interaction: ["Explain why an answer is right or wrong.", "Let people try again without losing their place.", "Show what's done and what's left."], avoid: ["Rewards that matter more than learning.", "Animations during reading.", "Time pressure by default."], components: ["steps", "progress", "radio-group", "accordion", "card", "alert"], principles: ["goal-gradient", "cognitive-load", "feedback"] },
  { id: "editorial", name: "Reading and publishing", tags: ["blog", "article", "news", "magazine", "editorial", "newsletter", "writing", "reading", "portfolio", "book"], density: "low",
    direction: "Typography carries it. Good text on a quiet page.", why: "People come to read. Everything else should wait until they've finished.",
    type: "A text family made for reading, at 18 to 20px, with 65 to 75 characters in a line. A clearly different heading size.", color: "Ink on a plain background, with one colour for links.", spacing: "Generous line height, and more space above headings than below.", layout: "One text column. Let pictures break out of it when they deserve to.",
    interaction: ["Keep links underlined.", "Let people jump to a section in long pieces."], avoid: ["A card around every post.", "Pop-ups before the first paragraph.", "Centred paragraphs."], components: ["list", "link", "breadcrumb", "avatar", "divider", "pagination"], principles: ["visual-hierarchy", "proximity", "figure-ground"] },
  { id: "booking", name: "Local service and booking", tags: ["booking", "restaurant", "hotel", "travel", "class", "studio", "event", "ticket", "salon", "reservation", "appointment", "venue"], density: "low",
    direction: "Show the place and the next free time.", why: "People want to know what it's like, when it's free and what it costs. Then they want to be done.",
    type: "One family with some character for names and headings, and plain text for facts.", color: "Take it from the place: its walls, signs or photos.", spacing: "Relaxed around photos, and compact around time and price.", layout: "Photo and facts first, then a calendar or list of times. Address and price are always easy to find.",
    interaction: ["Show free times without asking for an account.", "Confirm with date, place and what to bring.", "Make cancelling easy to find."], avoid: ["Stock photos of somewhere else.", "Hiding the price until the end.", "False “2 people are looking” messages."], components: ["calendar", "card", "number-field", "alert", "carousel", "date-field"], principles: ["peak-end", "visual-hierarchy", "choice-architecture"] },
  { id: "admin", name: "Business and admin", tags: ["admin", "crm", "enterprise", "internal", "back office", "inventory", "hr", "management", "operations", "b2b", "support", "helpdesk"], density: "high",
    direction: "Efficient and even. Made for people who use it all day.", why: "They learn it once and repeat the same work hundreds of times. Speed and predictability matter more than charm.",
    type: "One plain family at 14 to 15px, and few sizes.", color: "Neutral, with colour only for state and the main action.", spacing: "Compact, and the same on every page.", layout: "Side navigation, then a table with filters above it. Details open next to the list.",
    interaction: ["Work on many rows at once.", "Shortcuts for frequent actions.", "Keep filters in the address, so people can share a view."], avoid: ["Large headings that push the table down.", "Cards in place of rows.", "Confirming every small thing."], components: ["table", "side-nav", "menu", "checkbox", "badge", "pagination", "drawer", "command-menu"], principles: ["consistency", "fitts-law", "recognition-over-recall"] },
  { id: "social", name: "Community and social", tags: ["social", "community", "chat", "messaging", "forum", "feed", "dating", "comments", "group"], density: "medium",
    direction: "People and their words come first.", why: "The content comes from users, so the design has to hold any length, language or photo.",
    type: "A plain family that covers many scripts. Names a little heavier than messages.", color: "Quiet, so people's photos stand out.", spacing: "Close within a conversation, and wider between them.", layout: "One stream, with writing always in reach.",
    interaction: ["Show a message at once, and say if it couldn't be sent.", "Make muting, blocking and reporting easy to find.", "Handle very long names and empty profiles."], avoid: ["Counts everywhere.", "Notifications about nothing.", "Making leaving hard."], components: ["avatar", "list", "textarea", "menu", "avatar-group", "tabs"], principles: ["proximity", "feedback", "error-prevention"] },
  { id: "saas", name: "Web software", tags: ["saas", "software", "platform", "b2b", "startup", "subscription", "workspace", "tool"], density: "medium",
    direction: "Show the product doing its job, in the product's own style.", why: "“Software as a service” says how it's sold, not what it's for. Take the look from the task and the people.",
    type: "The brand's family if there is one. Otherwise one plain family with three or four sizes.", color: "The brand's colour for the main action only. Everything else neutral.", spacing: "Medium. Tighter in tables, looser in forms.", layout: "Choose by content: a table for things to compare, one column for forms, and a list with details for things to work through.",
    interaction: ["Say what happens after each action.", "Empty screens that lead to a first real result."], avoid: ["Three feature cards with icons by default.", "A purple and blue gradient as a stand-in for a brand.", "Numbers on the dashboard that nobody asked for."], components: ["side-nav", "table", "tabs", "card", "empty-state", "menu"], principles: ["visual-hierarchy", "consistency", "jakobs-law"] },
];

type PageKind = { id: string; name: string; tags: string[]; layout: string; density?: Density; notes: string[]; components: string[] };
export const pageKinds: PageKind[] = [
  { id: "settings", name: "Settings", tags: ["settings", "account", "profile", "notification", "security"], layout: "Group by what people want to change. One column of fields, with the group's name above or to the left.", notes: ["Save each group on its own, and say so when it's saved.", "Put deleting the account last, apart from the rest."], components: ["side-nav", "input", "switch", "password-field", "select", "action-button", "confirm-dialog", "alert"] },
  { id: "dashboard", name: "Dashboard", tags: ["dashboard", "summary", "daily", "metric", "report", "monitoring"], layout: "Start with what needs attention, then today's work, then trends. Different sizes for different importance.", notes: ["Leave out any number that wouldn't change what someone does.", "Give every number a period and a comparison."], components: ["stat", "table", "list", "segmented-control", "alert", "skeleton"] },
  { id: "pricing", name: "Pricing", tags: ["pricing", "plan", "subscription", "billing", "upgrade"], layout: "Plans side by side, with the same facts in the same order. A table underneath for people who compare in detail.", notes: ["Show the full price, the currency and when it renews.", "If you suggest a plan, say who it's for."], components: ["segmented-control", "card", "table", "accordion", "button"] },
  { id: "checkout", name: "Checkout", tags: ["checkout", "payment", "cart", "order"], layout: "One column of fields, with a summary of the order that stays visible.", notes: ["Leave out the site's navigation.", "Show every cost before the last step."], components: ["steps", "input", "radio-group", "number-field", "action-button", "alert"] },
  { id: "auth", name: "Sign in and sign up", tags: ["login", "register", "password", "authentication", "reset", "verify"], layout: "One narrow column, with nothing else to look at.", notes: ["Let password managers fill it in.", "Put “Forgot password” next to the password."], components: ["input", "password-field", "code-field", "action-button", "link", "divider", "alert"] },
  { id: "form", name: "Form", tags: ["form", "application", "survey", "contact", "request", "onboarding", "wizard", "register"], layout: "One column, with labels above the fields. Group fields that belong together, with a heading.", notes: ["Ask only for what you'll use.", "Say what happens after it's sent."], components: ["input", "textarea", "select", "radio-group", "checkbox", "steps", "action-button", "alert"] },
  { id: "landing", name: "Landing page", tags: ["landing", "marketing", "homepage", "campaign", "launch", "waitlist", "promotional"], layout: "Open with the most specific thing you have: the product itself, a real photo or a real result. Vary the sections by what each one has to say.", notes: ["Say what it is and what it costs.", "One action, repeated, not five different ones."], components: ["navbar", "button", "card", "accordion", "input", "carousel"] },
  { id: "list", name: "List or search results", tags: ["list", "search", "results", "browse", "catalog", "directory", "inbox", "orders", "table"], layout: "Filters where people can see them, then the results. The number of results stays visible.", notes: ["Say which filters are on, and let people clear them.", "Plan for no results, one result and thousands."], components: ["input", "select", "list", "table", "pagination", "empty-state", "drawer"] },
  { id: "detail", name: "Detail page", tags: ["detail", "item", "product", "event", "article", "record"], layout: "Name and main facts first, then the main action, then the rest in order of use.", notes: ["Make the way back clear."], components: ["breadcrumb", "tabs", "badge", "menu", "timeline"] },
  { id: "docs", name: "Documentation", tags: ["documentation", "docs", "help", "guide", "reference", "faq"], layout: "Pages on the left, text in the middle, and sections of the page on the right.", density: "medium", notes: ["Put a working example before the explanation."], components: ["side-nav", "code-block", "tabs", "breadcrumb", "accordion", "alert"] },
];

const TONES: Record<string, { type?: string; color?: string; spacing?: string; interaction?: string; avoid?: string }> = {
  calm: { color: "Lower the contrast between surfaces, but not between text and background.", spacing: "Add space between groups, and take away lines.", avoid: "Several things asking for attention at once." },
  focused: { spacing: "Give the main task the most room, and push the rest to the edge.", avoid: "Side content next to the main task." },
  encouraging: { interaction: "Say what's been done before what's left.", avoid: "Guilt, streaks and fake praise." },
  playful: { type: "A heading family with some personality. Keep the text plain.", color: "Two or three clear colours with their own jobs.", interaction: "Put the fun in finished moments, not in the way of the task.", avoid: "Jokes in errors." },
  serious: { type: "A restrained scale, with no very large headings.", color: "Fewer colours, and darker ones.", avoid: "Exclamation marks." },
  premium: { type: "Fewer sizes, set with care.", spacing: "More space around fewer things.", avoid: "Gold, gloss and the word “luxury”." },
  energetic: { type: "Heavier headings, with tight line spacing.", color: "One bright colour used boldly in a few places.", avoid: "Making everything bright." },
  friendly: { type: "Slightly larger text, and plain words.", interaction: "Write the way a helpful person speaks.", avoid: "Baby talk." },
  technical: { type: "Monospace for values and code only.", spacing: "Compact.", avoid: "Decorative code that means nothing." },
  trustworthy: { interaction: "Show where numbers come from, and how to reach a person.", avoid: "Claims with no source." },
  minimal: { spacing: "Let space do the work of lines and boxes.", avoid: "Hiding things people need in the name of clean." },
  bold: { type: "One very large size, used once on a page.", avoid: "Bold text everywhere." },
};
const TONE_ALIASES: Record<string, string> = { relaxed: "calm", quiet: "calm", peaceful: "calm", clean: "minimal", simple: "minimal", fun: "playful", professional: "serious", formal: "serious", luxury: "premium", elegant: "premium", warm: "friendly", reassuring: "calm", motivating: "encouraging", supportive: "encouraging", precise: "technical", credible: "trustworthy", confident: "bold", vibrant: "energetic", lively: "energetic" };

const AUDIENCES: { tags: string[]; note: string; density?: Density }[] = [
  { tags: ["elderly", "older", "senior", "low vision", "accessibility"], note: "Start text at 18px, and make targets at least 44px. Avoid gestures with no visible button.", density: "low" },
  { tags: ["children", "kids", "child", "toddler", "preschool"], note: "Use pictures and sound with few words, large targets and no dead ends. Keep adult settings behind a step.", density: "low" },
  { tags: ["busy", "professional", "manager", "executive"], note: "Put the answer first, and let them finish in one visit." },
  { tags: ["developer", "expert", "analyst", "trader", "power", "admin", "accountant", "operator"], note: "They'll accept more on the screen if it saves steps. Support the keyboard.", density: "high" },
  { tags: ["beginner", "first", "novice", "new"], note: "Explain words where they appear, and suggest a first step.", density: "low" },
  { tags: ["health", "caregiver", "carer", "worried"], note: "They may be stressed. Use short sentences, and one thing at a time.", density: "low" },
];

const ROLES = ["background", "surface", "elevated surface", "primary text", "secondary text", "muted text", "border", "primary action", "secondary action", "focus indicator", "success", "warning", "error", "information", "disabled"] as const;
const ROLE_HINTS: Record<(typeof ROLES)[number], RegExp> = {
  background: /^(--)?(color-)?(bg|background|canvas|page)$/i, surface: /surface|card(?!-fore)|panel/i, "elevated surface": /elevated|popover(?!-fore)|overlay|raised/i, "primary text": /^(--)?(color-)?(text|foreground|fg|ink|body|text-primary)$/i, "secondary text": /(text|fg|foreground).*(secondary|soft|2)|secondary-foreground/i, "muted text": /muted|subtle|faint/i,
  border: /border|line|divider|outline-color|stroke/i, "primary action": /^(--)?(color-)?(primary|brand|accent|action)$/i, "secondary action": /^(--)?(color-)?secondary$/i, "focus indicator": /ring|focus/i, success: /success|positive/i, warning: /warn/i, error: /error|danger|destructive|negative/i, information: /info/i, disabled: /disabled/i,
};
const ROLE_ADVICE: Record<(typeof ROLES)[number], string> = {
  background: "The page itself.", surface: "Only for things that sit apart from the page.", "elevated surface": "Menus and dialogs. Separate them from the page with a shadow or a line.", "primary text": "At least 4.5 to 1 on the background. Aim higher for long text.", "secondary text": "Labels and details. Still at least 4.5 to 1.", "muted text": "Hints. Still at least 4.5 to 1 if people need to read it.",
  border: "Light for dividers. At least 3 to 1 for the edge of a field if nothing else shows where it is.", "primary action": "One colour, only for the main action.", "secondary action": "Neutral, so it doesn't compete.", "focus indicator": "At least 3 to 1 against what's next to it.", success: "Always with a word or an icon.", warning: "Dark text on a light tint. Yellow text is hard to read.", error: "Always with words that say how to fix it.", information: "Can be the same as the neutral style.", disabled: "Say why it's off, near the control.",
};

const best = <T extends { tags: string[] }>(wanted: Set<string>, list: T[]) => list.map((item) => ({ item, ...score(wanted, item.tags) })).filter((s) => s.points > 0).sort((a, b) => b.points - a.points);

export type DirectionInput = { productType?: string; pageType?: string; audience?: string; tone?: string[]; existingDesignTokens?: Record<string, unknown>; platform?: string; conventions?: string; detail?: "concise" | "detailed" };

export function getDesignDirection(input: DirectionInput) {
  const { productType = "", pageType = "", audience = "", tone = [], existingDesignTokens = {}, platform = "web", conventions, detail = "concise" } = input;
  if (!productType.trim() && !pageType.trim()) throw new Error("Say what the product or the page is, such as “Productivity application” or “Pricing page”.");
  // The product says more about the look than the page or the people do.
  const product = best(toSet(productType), products)[0]?.item ?? best(toSet(pageType, audience), products)[0]?.item;
  const page = best(toSet(pageType), pageKinds)[0]?.item;
  const chosen = product ?? products.find((p) => p.id === "saas")!;
  const people = best(toSet(audience), AUDIENCES).map((a) => a.item);
  const known = tone.map((t) => t.toLowerCase().trim()).map((t) => ({ said: t, tone: TONES[TONE_ALIASES[t] ?? t] }));
  const moods = known.filter((t) => t.tone);
  const density = people.find((p) => p.density)?.density ?? page?.density ?? chosen.density;
  const phone = /mobile|phone|ios|android|native/i.test(platform);

  const tokens = Object.entries(flatten(existingDesignTokens));
  const used = new Set<string>();
  const colorRoles = ROLES.map((role) => {
    const token = tokens.find(([name, value]) => !used.has(name) && ROLE_HINTS[role].test(name.replace(/^--/, "")) && /^(#|rgb|hsl|oklch|lab|color|var)/i.test(String(value)));
    if (token) used.add(token[0]);
    return { role, use: token ? token[0] : null, value: token ? String(token[1]) : null, advice: ROLE_ADVICE[role] };
  });
  const hasTokens = tokens.length > 0;
  const components = [...new Set([...chosen.components, ...(page?.components ?? [])])].slice(0, 9);

  return {
    direction: chosen.direction,
    basedOn: { product: product ? chosen.name : `Not recognised, so this uses general advice for ${chosen.name.toLowerCase()}`, page: page?.name ?? (pageType ? "Not recognised" : "Not given"), tone: moods.map((m) => m.said), ignoredTone: known.filter((t) => !t.tone).map((t) => t.said) },
    decideFirst: ["What is the one thing this page must help someone do?", ...(audience ? [] : ["Who is it for, and how often will they use it?"]), ...(hasTokens || conventions ? [] : ["Does the project already have fonts, colours or components? If so, use them."])],
    layout: { approach: page?.layout ?? chosen.layout, notes: [...(page ? [chosen.layout] : []), ...(phone ? ["Put the main action where a thumb can reach, and use the platform's own controls."] : []), ...(page?.notes ?? [])] },
    density: { level: density, meaning: { low: "Few things at once, with larger text and targets.", medium: "Comfortable rows and fields, with the main task first.", high: "Compact rows and small gaps. Alignment and lines keep it readable." }[density] },
    typography: [hasFont(tokens) ? "Keep the project's fonts." : "Keep the project's fonts if it has any. Don't add one without a reason.", chosen.type, ...moods.flatMap((m) => m.tone.type ?? [])],
    color: {
      approach: hasTokens ? "Use the project's own colours. Don't add new brand colours." : "Take the accent from the brand. If there isn't one yet, ask, because this tool won't invent it.",
      guidance: [chosen.color, ...moods.flatMap((m) => m.tone.color ?? [])],
      roles: detail === "detailed" ? colorRoles : colorRoles.filter((r) => r.use || ["background", "primary text", "secondary text", "border", "primary action", "focus indicator", "error"].includes(r.role)),
    },
    spacing: { scale: spacingTokens(tokens) ?? [4, 8, 12, 16, 20, 24, 32, 40, 48, 64], source: spacingTokens(tokens) ? "The project's own scale." : "A starting point. Change it to suit the project.", guidance: [chosen.spacing, ...moods.flatMap((m) => m.tone.spacing ?? [])] },
    components: components.map((id) => ({ id, name: kinds[id].title, how: kinds[id].compose })),
    interaction: [...chosen.interaction, ...moods.flatMap((m) => m.tone.interaction ?? []), "Plan for loading, empty and error states with real content."],
    motion: motionAdvice(`${productType} ${pageType}`),
    audience: people.slice(0, 2).map((p) => p.note),
    avoid: [...chosen.avoid, ...moods.flatMap((m) => m.tone.avoid ?? [])],
    why: [chosen.why, `These are design judgements based on what this kind of product is for. They aren't proven rules.`],
    principles: chosen.principles,
  };
}
function flatten(tokens: Record<string, unknown>, prefix = ""): Record<string, string | number> {
  return Object.fromEntries(Object.entries(tokens).flatMap(([k, v]) => typeof v === "object" && v !== null ? Object.entries(flatten(v as Record<string, unknown>, `${prefix}${k}-`)) : typeof v === "string" || typeof v === "number" ? [[`${prefix}${k}`, v]] : []));
}
const hasFont = (tokens: [string, unknown][]) => tokens.some(([name]) => /font|typeface/i.test(name));
function spacingTokens(tokens: [string, unknown][]) {
  const px = tokens.filter(([name]) => /spac|gap/i.test(name)).map(([, v]) => { const m = String(v).match(/^([\d.]+)(px|rem)?$/); return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : NaN; }).filter((n) => n > 0);
  return px.length >= 3 ? [...new Set(px)].sort((a, b) => a - b) : null;
}

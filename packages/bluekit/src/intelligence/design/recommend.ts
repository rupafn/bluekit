import { components as styles, kinds } from "../../catalog-index.ts";
import { pageKinds, products } from "./directions.ts";
import { score, toSet, words } from "./match.ts";
import { principleById, principles } from "./principles.ts";
import { referenceById } from "./references.ts";

/** Things people often ask for that BlueKit doesn't have. Say so, rather than suggest something that nearly fits. */
const MISSING: { tags: string[]; what: string; instead: string }[] = [
  { tags: ["chart", "graph", "plot", "sparkline", "line chart", "bar chart", "pie chart"], what: "Charts", instead: "Use a chart library, or a table if exact numbers matter more." },
  { tags: ["rich text", "wysiwyg", "markdown editor", "text editor"], what: "A rich text editor", instead: "Use an editor library. The textarea is for plain text." },
  { tags: ["map", "geolocation"], what: "Maps", instead: "Use a map service. Give the address in text as well." },
  { tags: ["video", "audio", "media player"], what: "A media player", instead: "Use the browser's own video element, with captions." },
  { tags: ["kanban", "drag and drop board", "sortable", "reorder"], what: "Boards and drag to reorder", instead: "Use a drag library, and give people buttons to move things too." },
  { tags: ["date range", "from to date"], what: "A date range picker", instead: "Use two date fields, with a check that the end is after the start." },
  { tags: ["tree", "folder tree", "file explorer"], what: "A tree view", instead: "Use nested lists or an accordion for two levels." },
  { tags: ["data grid", "spreadsheet", "editable table", "virtualized"], what: "An editable data grid", instead: "The table is for reading. Use a grid library for editing cells or many thousands of rows." },
  { tags: ["color picker"], what: "A colour picker", instead: "Use the browser's own colour input." },
];
/** Some requests need more than one component, whatever words they use. */
const TASKS: { when: RegExp; needs: string[]; why: string }[] = [
  { when: /change.*password|password.*change|new password/, needs: ["password-field", "action-button"], why: "Two password fields and a button that says when it's saved" },
  { when: /personal info|contact detail|edit.*profile|profile.*edit|address/, needs: ["input", "action-button"], why: "Fields people can edit, with one save button for the group" },
  { when: /notification|email preference|reminder/, needs: ["switch"], why: "Each one turns on or off straight away" },
  { when: /delete|deactivat|close.*account|cancel.*(plan|subscription|booking)/, needs: ["confirm-dialog"], why: "It's hard to undo, so ask first and say what will happen" },
  { when: /log ?in|sign ?in/, needs: ["input", "password-field", "action-button", "link"], why: "Email, password, one button and a way to reset it" },
  { when: /sign ?up|register|create.*account/, needs: ["input", "password-field", "checkbox", "action-button"], why: "Only what's needed to start" },
  { when: /verif|one.?time code|2fa|two.?factor/, needs: ["code-field"], why: "Phones can fill the code in" },
  { when: /search|find|look up/, needs: ["input", "empty-state"], why: "A field for the search, and something useful when nothing matches" },
  { when: /filter/, needs: ["checkbox", "select", "drawer"], why: "Filters beside the results, and in a drawer on phones" },
  { when: /upload|attach|import/, needs: ["file-drop", "progress"], why: "A place to add files, and how far along they are" },
  { when: /(view|list|see|browse|track|manage).*(order|invoice|transaction|customer|user|member|payment)|billing history/, needs: ["table", "badge", "pagination"], why: "Rows people compare, with a state and pages" },
  { when: /pric(e|ing)|plan|tier|subscription/, needs: ["card", "segmented-control", "button"], why: "Plans side by side, and a switch between monthly and yearly" },
  { when: /multi.?step|wizard|onboarding|checkout/, needs: ["steps", "input", "action-button"], why: "People see where they are and what's left" },
  { when: /faq|common question/, needs: ["accordion"], why: "People open only the question they have" },
  { when: /(pick|choose|book).*(date|day|time|slot)|availab|appointment|booking/, needs: ["calendar", "alert"], why: "A month to pick from, and a clear confirmation" },
  { when: /review|rate |rating/, needs: ["rating", "textarea"], why: "A score, and room for words" },
  { when: /comment|message|feedback/, needs: ["textarea", "action-button"], why: "Room to write, and a clear result after sending" },
  { when: /task|to-?do|habit/, needs: ["checkbox", "list", "input", "empty-state"], why: "Add, tick and see what's left" },
  { when: /invite|share.*(with|team)/, needs: ["tag-field", "select", "action-button"], why: "Several addresses at once, with a role" },
];

const kindIds = Object.keys(kinds);
const describe = (id: string) => { const k = kinds[id]; return { id, name: k.title, install: k.variants[0], styles: k.variants.length }; };

export type RecommendInput = { useCase: string; requirements?: string[]; platform?: string; limit?: number; detail?: "concise" | "detailed" };

export function recommendComponents({ useCase, requirements = [], platform = "web", limit = 8, detail = "concise" }: RecommendInput) {
  if (!useCase.trim() && !requirements.length) throw new Error("Say what the page or feature is for.");
  const reasons = new Map<string, { points: number; why: Set<string>; for: Set<string> }>();
  const add = (id: string, points: number, why: string, need?: string) => {
    const r = reasons.get(id) ?? { points: 0, why: new Set<string>(), for: new Set<string>() };
    r.points += points; r.why.add(why); if (need) r.for.add(need);
    reasons.set(id, r);
  };
  const page = pageKinds.map((p) => ({ p, ...score(toSet(useCase), p.tags) })).filter((s) => s.points > 0).sort((a, b) => b.points - a.points)[0]?.p;
  const product = products.map((p) => ({ p, ...score(toSet(useCase), p.tags) })).filter((s) => s.points > 0).sort((a, b) => b.points - a.points)[0]?.p;
  const needs = requirements.length ? requirements : [useCase];
  const unmet: string[] = [];
  for (const need of needs) {
    let met = false;
    for (const task of TASKS) if (task.when.test(need.toLowerCase())) { met = true; task.needs.forEach((id, i) => add(id, 7 - i, `${task.why}.`, need)); }
    const wanted = new Set(words(need));
    const ranked = kindIds.map((id) => ({ id, ...score(wanted, [kinds[id].title, ...kinds[id].tags]) })).filter((s) => s.points >= 3).sort((a, b) => b.points - a.points).slice(0, met ? 1 : 3);
    for (const { id, points, hits } of ranked) { met = true; add(id, Math.min(points, 6), kinds[id].about, need); void hits; }
    if (!met && !(need === useCase && (page || product))) unmet.push(need);
  }
  if (page) page.components.forEach((id, i) => add(id, 2.5 - i * 0.2, `Usual on a ${page.name.toLowerCase()} page. ${kinds[id].about}`));
  // On these pages the page itself decides more than the product does.
  if (product && !["pricing", "auth", "checkout", "landing", "settings"].includes(page?.id ?? "")) product.components.forEach((id, i) => add(id, 1.8 - i * 0.2, `Common in ${product.name.toLowerCase()} products. ${kinds[id].about}`));

  const chosen = [...reasons.entries()].sort((a, b) => b[1].points - a[1].points).slice(0, Math.max(1, Math.min(limit, 20)));
  const all = [useCase, ...requirements].join(" ").toLowerCase();
  const missing = MISSING.filter((m) => m.tags.some((t) => new RegExp(`\\b${t}s?\\b`).test(all))).map(({ what, instead }) => ({ what, instead }));
  const ids = chosen.map(([id]) => id);
  const ruleIds = [...new Set(ids.flatMap((id) => kinds[id].principles))];
  const ranked = ruleIds.map((id) => ({ id, uses: ids.filter((c) => kinds[c].principles.includes(id)).length })).sort((a, b) => b.uses - a.uses).slice(0, 5);
  const order: [string, string[]][] = [["Navigation", ["navbar", "side-nav", "breadcrumb", "steps", "tabs", "segmented-control"]], ["Actions", ["button", "action-button", "split-button", "button-group", "link"]], ["Over the page", ["dialog", "drawer", "popover", "menu", "tooltip", "confirm-dialog", "command-menu"]], ["Messages and waiting", ["alert", "skeleton", "spinner", "progress", "empty-state"]]];
  const placed = new Set(order.flatMap(([, list]) => list));
  const part = (name: string) => order.find(([n]) => n === name)![1].filter((id) => ids.includes(id));

  return {
    recommended: chosen.map(([id, r]) => ({
      ...describe(id), why: [...r.why].slice(0, 2), ...(r.for.size ? { for: [...r.for] } : {}), place: kinds[id].compose,
      ...(detail === "detailed" ? { avoid: kinds[id].avoid, mistakes: kinds[id].mistakes, states: kinds[id].states, accessibility: kinds[id].accessibility } : {}),
    })),
    hierarchy: [
      { part: "Navigation", components: part("Navigation") },
      ...(requirements.length > 1 ? requirements.map((need) => ({ part: need, components: chosen.filter(([id, r]) => r.for.has(need) && !part("Over the page").includes(id)).map(([id]) => id) })) : [{ part: "Content", components: ids.filter((id) => !placed.has(id)) }, { part: "Actions", components: part("Actions") }]),
      { part: "Messages and waiting", components: part("Messages and waiting") },
      { part: "Over the page", components: part("Over the page") },
    ].filter((p) => p.components.length),
    layout: page ? [page.layout, ...page.notes] : ["Decide what matters most, and give it the most room.", "One column for forms. A table for things people compare."],
    states: [...new Set(ids.flatMap((id) => kinds[id].states))].filter((s) => !["default", "hover", "focus"].includes(s)).map((state) => ({ state, components: ids.filter((id) => kinds[id].states.includes(state)) })),
    principles: ranked.map(({ id }) => ({ id, name: principleById(id)!.name, summary: principleById(id)!.summary })),
    accessibility: [...new Set(ids.slice(0, 5).flatMap((id) => kinds[id].accessibility.slice(0, 1).map((a) => `${kinds[id].title}: ${a}`)))],
    alternatives: ids.slice(0, detail === "detailed" ? 8 : 4).flatMap((id) => kinds[id].alternatives.filter((a) => !ids.includes(a)).slice(0, 1).map((a) => ({ insteadOf: id, consider: a, when: kinds[a].useCases[0] }))),
    missing: [...missing, ...unmet.filter((n) => !missing.some((m) => n.toLowerCase().includes(m.what.toLowerCase().split(" ").at(-1)!))).map((need) => ({ what: need, instead: "No BlueKit component matched this. Describe it in other words, or build it with the project's own parts." }))],
    note: `If the project already has a component that does the job, keep it.${/mobile|native|ios|android/i.test(platform) ? " BlueKit uses HTML and CSS, so it works in mobile browsers but not in React Native screens." : ""}`,
    totalStyles: styles.length,
  };
}

export type GuidelinesInput = { useCase?: string; component?: string; audience?: string; productType?: string; platform?: string; task?: string; detailLevel?: "concise" | "detailed"; limit?: number; known?: string[] };

export function getDesignGuidelines(input: GuidelinesInput) {
  const { useCase = "", component, audience = "", productType = "", platform = "web", task = "", detailLevel = "concise", known = [] } = input;
  const id = component && (kinds[component] ? component : styles.find((c) => c.id === component)?.kind ?? kindIds.find((k) => kinds[k].title.toLowerCase() === component.toLowerCase()));
  if (component && !id) throw new Error(`There is no component called “${component}”. Call search_components to see them all.`);
  if (!useCase.trim() && !task.trim() && !id) throw new Error("Give a useCase, a task or a component.");
  const wanted = toSet(useCase, task, audience, productType, platform);
  const limit = Math.max(1, Math.min(input.limit ?? (detailLevel === "detailed" ? 6 : 4), principles.length));
  const ranked = principles
    .map((p) => { const s = score(wanted, p.tags); return { p, points: s.points + (id && kinds[id].principles.includes(p.id) ? 8 - kinds[id].principles.indexOf(p.id) : 0) + (id && p.components.includes(id) ? 2 : 0), hits: s.hits }; })
    .sort((a, b) => b.points - a.points || principles.indexOf(a.p) - principles.indexOf(b.p));
  let list = ranked.filter((r) => r.points > 0);
  const matched = list.length > 0;
  // These three help with any page, so they stand in when nothing matched.
  if (!matched) list = ranked.filter((r) => ["visual-hierarchy", "feedback", "wcag"].includes(r.p.id));
  const fresh = list.filter((r) => !known.includes(r.p.id));
  const top = fresh.slice(0, limit);
  const page = pageKinds.map((p) => ({ p, ...score(toSet(useCase, task), p.tags) })).filter((s) => s.points > 0).sort((a, b) => b.points - a.points)[0]?.p;
  const suggested = [...new Set([...(id ? [id, ...kinds[id].pairs] : []), ...(page?.components ?? []), ...top.flatMap((r) => r.p.components.slice(0, 2))])].slice(0, 7);
  const full = detailLevel === "detailed";
  return {
    ...(matched ? {} : { note: "Nothing matched closely, so these are the ones that help on any page. Describe the task for better advice." }),
    principles: top.map(({ p, hits }) => ({
      id: p.id, name: p.name, evidence: p.evidence, summary: p.summary, apply: p.application, ...(hits.length ? { matched: hits.slice(0, 4) } : {}),
      do: full ? p.recommended : p.recommended.slice(0, 2), avoid: full ? p.discouraged : p.discouraged.slice(0, 1), limit: p.limitations[0],
      ...(full ? { explanation: p.explanation, limitations: p.limitations, exceptions: p.exceptions, good: p.good, poor: p.poor } : {}),
    })),
    page: page ? { type: page.name, layout: page.layout, notes: page.notes } : null,
    accessibility: ["Everything works with a keyboard, and focus is visible.", "Text contrast is at least 4.5 to 1.", ...(id ? kinds[id].accessibility.slice(0, 2) : ["Every field and button has a name."])],
    commonMistakes: (id ? kinds[id].mistakes : suggested.slice(0, 3).flatMap((c) => kinds[c].mistakes.slice(0, 1).map((m) => `${kinds[c].title}: ${m}`))),
    components: suggested.map((c) => ({ id: c, name: kinds[c].title, install: kinds[c].variants[0] })),
    references: [...new Set(top.flatMap((r) => (full ? r.p.references : r.p.references.slice(0, 1))))].map((r) => { const ref = referenceById(r)!; return { id: ref.id, title: ref.title, year: ref.year, url: ref.url ?? null, status: ref.status }; }),
    more: { remaining: Math.max(0, fresh.length - top.length), ids: fresh.slice(limit, limit + 6).map((r) => r.p.id) },
  };
}

/** The short guidance that comes with a component. */
export function componentGuidance(id: string) {
  const k = kinds[id];
  return {
    use: k.useCases.slice(0, 2), avoid: k.avoid.slice(0, 2), place: k.compose,
    principles: k.principles.slice(0, 3).map((p) => { const x = principleById(p)!; return { id: p, name: x.name, summary: x.summary }; }),
    accessibility: k.accessibility.slice(0, 2), states: k.states, mistakes: k.mistakes.slice(0, 2), alternatives: k.alternatives,
  };
}
export function guidanceText(id: string) {
  const g = componentGuidance(id);
  return [
    `Design guidance for ${kinds[id].title}`,
    `Use it for: ${g.use.join(" ")}`,
    `Not for: ${g.avoid.join(" ")}`,
    `Where it goes: ${g.place}`,
    `Principles: ${g.principles.map((p) => `${p.name} (${p.summary})`).join(" ")}`,
    `Accessibility: ${g.accessibility.join(" ")}`,
    `States it handles: ${g.states.join(", ")}.`,
    `Common mistakes: ${g.mistakes.join(" ")}`,
  ].join("\n");
}

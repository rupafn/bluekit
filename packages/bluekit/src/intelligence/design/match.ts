/** Finds things by words. The same words always give the same result. */
const STOP = new Set("a an and are as at be build by can create design do for from get have how i in into is it make me my need new of on or our page please screen should show that the their them this to ui up use user users want we web website which with you your app application interface".split(" "));
const SAME: Record<string, string> = {
  signin: "login", "sign-in": "login", logon: "login", signup: "register", registration: "register", colour: "color", customise: "customize", mail: "email", emails: "email", purchase: "buy", purchases: "buy", basket: "cart", shop: "ecommerce", store: "ecommerce", storefront: "ecommerce", retail: "ecommerce", "e-commerce": "ecommerce", medical: "health", healthcare: "health", clinic: "health", patient: "health", patients: "health", hospital: "health",
  fintech: "finance", banking: "finance", bank: "finance", financial: "finance", accounting: "finance", budget: "finance", trading: "finance", invoices: "invoice", api: "developer", sdk: "developer", devtool: "developer", devtools: "developer", cli: "developer", engineers: "developer", developers: "developer", programmers: "developer",
  subscribe: "subscription", tier: "plan", tiers: "plan", preferences: "settings", preference: "settings", configuration: "settings", todo: "task", todos: "task", tasks: "task", habits: "habit", overview: "dashboard", analytics: "dashboard", metrics: "metric", kpis: "metric", photo: "image", photos: "image", picture: "image", pictures: "image", person: "people", members: "people", team: "people",
  remove: "delete", removing: "delete", erase: "delete", modify: "edit", update: "edit", updating: "edit", editing: "edit", choose: "pick", select: "pick", selecting: "pick", choosing: "pick", alerts: "notification", notify: "notification", student: "education", students: "education", learning: "education", lesson: "education", lessons: "education", course: "education", courses: "education", school: "education",
};
const stem = (w: string) => (w.length > 4 && /[^s]s$/.test(w) && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w);
export function words(text: string): string[] {
  return (text.toLowerCase().replace(/sign[\s-]?in\b/g, "login").replace(/sign[\s-]?up\b/g, "register").replace(/e-commerce/g, "ecommerce").match(/[a-z0-9]+/g) ?? [])
    .map((w) => SAME[w] ?? SAME[stem(w)] ?? stem(w)).filter((w) => w.length > 1 && !STOP.has(w));
}
/** How well text fits a list of tags. A whole phrase counts for more than one word of it. */
export function score(wanted: Set<string>, tags: string[]): { points: number; hits: string[] } {
  let points = 0;
  const hits: string[] = [];
  for (const tag of tags) {
    const parts = words(tag);
    if (!parts.length) continue;
    const found = parts.filter((p) => wanted.has(p)).length;
    if (found === parts.length) { points += parts.length > 1 ? 4 : 3; hits.push(tag); }
    else if (found && parts.length > 2 && found / parts.length >= 0.5) points += 0.5;
  }
  return { points, hits };
}
export const toSet = (...texts: (string | undefined)[]) => new Set(texts.flatMap((t) => words(t ?? "")));

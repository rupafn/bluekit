import { blockCategories, blockFiles, blockShared } from "./blocks.ts";
import { principleById } from "./intelligence/design/principles.ts";
import { motionCode, motionImport } from "./motion-code.ts";
import type { Language, MotionItem } from "./types.ts";

/** One block as an agent needs it: the files, how to use it, what to connect, and why it's designed this way. */
export function blockBrief(item: MotionItem, { language = "ts", values = {}, have = [] }: { language?: Language; values?: Record<string, unknown>; have?: string[] } = {}) {
  const names = item.props.map((p) => p.name), wrong = Object.keys(values).filter((v) => !names.includes(v));
  if (wrong.length) throw new Error(`${item.title} has no option called ${wrong.join(" or ")}. It has ${names.join(", ")}.`);
  const own = (path: string) => have.some((h) => path.split("/").pop()!.replace(/\.\w+$/, "") === h.replace(/\.\w+$/, ""));
  const all = blockFiles(item, language), files = all.filter((f) => !own(f.path)), skipped = all.filter((f) => own(f.path));
  const list = (title: string, lines: string[] = []) => (lines.length ? `${title}\n${lines.map((l) => `- ${l}`).join("\n")}` : "");
  return [
    files.map((f) => `--- ${f.path}\n${f.content}`).join("\n"),
    skipped.length ? `Left out because the project has them: ${skipped.map((f) => f.path).join(", ")}.` : "",
    `${item.title} (${item.name}): ${item.about} (BlueKit block, ${blockCategories[item.category].title}, version ${item.version}, ${item.tier})`,
    `Install: write the files above into one folder, or run npx shadcn@latest add "https://bluekit.dev/r/${item.id}.json". It needs ${item.dependencies.join(", ")}, and nothing else. If a file is there already, compare it before you replace it, because the project may have changed it.`,
    `For another block, pass have: ${JSON.stringify([...new Set(all.filter((f) => f.what !== "block").map((f) => f.path.split("/").pop()!.replace(/\.\w+$/, "")))])}.`,
    `Use it like this:\n${motionImport(item.id, item.name)}\n\n${motionCode(item, { ...item.demo, ...values })}\nThe names, prices and numbers are examples. Use the project's own, and never leave made-up facts on a real page.`,
    list("What your code has to do:", item.needs),
    list("Options:", item.props.map((p) => `${p.name}${p.required ? " (needed)" : ""}: ${p.type}${p.default === undefined ? "" : `, starts as ${JSON.stringify(p.default)}`}. ${p.about}`)),
    "Look: give it the project's colours with primary, accent, paper and ink. For every block at once, set --block-primary, --block-accent, --block-paper, --block-ink, --block-corners and --block-gap on :root.",
    `What people see first: ${item.hierarchy}`, `Easy to take in: ${item.load}`,
    list("Why it's made this way:", item.principles?.map((p) => `${principleById(p.id)!.name}: ${p.how}`)),
    list("Good for:", item.uses), list("Not for:", item.avoid), list("Getting it right:", item.tips), list("Common mistakes:", item.mistakes),
    list("In place of it:", item.alternatives?.map((a) => `${a.id}: ${a.when}`)),
    list("Accessibility:", item.access), list("Keys:", item.keyboard?.map(([keys, what]) => `${keys}: ${what}`)),
    list("States it handles:", item.states), `On phones: ${item.mobile}`,
  ].filter(Boolean).join("\n\n");
}
/** The parts an agent can read without the code. */
export const blockSummary = (item: MotionItem) => ({ id: item.id, name: item.name, title: item.title, type: item.type, category: item.category, tier: item.tier, version: item.version, dependencies: item.dependencies, components: item.components, shared: item.shared.filter((s) => blockShared[s]), files: blockFiles(item).map((f) => f.path) });

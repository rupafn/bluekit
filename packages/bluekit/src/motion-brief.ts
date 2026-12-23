import { motionFit } from "./intelligence/design/motion.ts";
import { motionCode, motionImport } from "./motion-code.ts";
import { bloomCategories, pieceFiles } from "./bloom.ts";
import { motionCategories } from "./motion.ts";
import type { Language, MotionItem } from "./types.ts";

const COST = { low: "Light", medium: "Medium", high: "Heavy" } as const;

/** One animation or Bloom component as an agent needs it: the files, how to use it, and when not to. */
export function motionBrief(item: MotionItem, { language = "ts", values = {}, have = [] }: { language?: Language; values?: Record<string, unknown>; have?: string[] } = {}) {
  const names = item.props.map((p) => p.name), wrong = Object.keys(values).filter((v) => !names.includes(v));
  if (wrong.length) throw new Error(`${item.name} has no option called ${wrong.join(" or ")}. It has ${names.join(", ")}.`);
  const own = (path: string) => have.some((h) => path.split("/").pop()!.startsWith(`${h.replace(/\.[jt]sx?$/, "")}.`));
  const all = pieceFiles(item, language), files = all.filter((f) => !own(f.path)), skipped = all.filter((f) => own(f.path)), bloom = item.type === "bloom", fit = bloom ? { careful: [] as string[] } : motionFit(item.id);
  const list = (title: string, lines: string[]) => (lines.length ? `${title}\n${lines.map((l) => `- ${l}`).join("\n")}` : "");
  return [
    files.map((f) => `--- ${f.path}\n${f.content}`).join("\n"),
    skipped.length ? `Left out because the project has them: ${skipped.map((f) => f.path).join(", ")}.` : "",
    `${item.name}: ${item.about} (${bloom ? `BlueKit Bloom, ${bloomCategories[item.category].title}` : motionCategories[item.category].title})`,
    `Install: write the files above. Keep them in one folder. It needs ${item.dependencies.join(", ")}, and nothing else.`,
    `Use it like this:\n${motionImport(item.id, item.name)}\n\n${motionCode(item, { ...item.demo, ...values })}\nPaths such as /motion/… are examples. Use the project's own pictures and words.`,
    list("Options:", item.props.map((p) => `${p.name}${p.required ? " (needed)" : ""}: ${p.type}${p.default === undefined ? "" : `, starts as ${JSON.stringify(p.default)}`}. ${p.about}`)),
    list("Good for:", item.uses), list("Not for:", item.avoid), list("Getting it right:", item.tips),
    fit.careful.length ? `Think twice in: ${fit.careful.join(", ")}.` : "",
    list("Accessibility:", item.access), item.keyboard?.length ? list("Keys:", item.keyboard.map(([keys, what]) => `${keys}: ${what}`)) : "",
    bloom ? `Colours, fonts and corners come from the --bloom- variables. Get a matching set with get_bloom_aesthetic. It suits ${item.aesthetics!.join(", ")}.` : "",
    `With less motion: ${item.reduced} It follows the person's own setting. Don't turn that off.`,
    `On phones: ${item.mobile}`,
    `Speed: ${COST[item.performance]}. ${item.speed}`,
    `Related: ${item.related.join(", ")}`,
  ].filter(Boolean).join("\n\n");
}

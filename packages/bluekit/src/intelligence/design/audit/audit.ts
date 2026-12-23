import { readCss } from "./css.ts";
import { isNativeFile } from "./native.ts";
import { nameFromContent, parseFile, type Parsed } from "./parse.ts";
import { checks, openingTag, RULES, type RuleId } from "./rules.ts";
import type { AuditInput, AuditResult, Finding, FindingCategory } from "./types.ts";

export const LIMITS = { files: 60, characters: 300_000 };
const CATEGORY_ORDER: FindingCategory[] = ["confirmed", "usability", "manual", "visual"];
const RANK = { high: 0, medium: 1, low: 2 };
const CODE = /\.[cm]?[jt]sx?$/;

/** Checks React code against the rules. It reads the code and never runs it. */
export function auditUi({ files, tokens = {} }: AuditInput): AuditResult {
  if (!files.length) throw new Error("Give at least one file to check.");
  if (files.length > LIMITS.files) throw new Error(`That's ${files.length} files. Check up to ${LIMITS.files} at a time.`);
  const styles = readCss(files.filter((f) => /\.(css|scss|pcss)$/.test(f.path)).map((f) => f.content));
  for (const [name, value] of Object.entries(tokens)) styles.vars.set(name.startsWith("--") ? name : `--${name}`, String(value));

  const findings: Finding[] = [];
  const unread: AuditResult["unread"] = [];
  const parsed: Parsed[] = [];
  for (const { path, content } of files) {
    if (/\.(css|scss|pcss)$/.test(path)) continue;
    if (!CODE.test(path) && /\.\w+$/.test(path)) { unread.push({ file: path, reason: "Only .jsx, .tsx, .js, .ts and .css files are checked." }); continue; }
    if (content.length > LIMITS.characters) { unread.push({ file: path, reason: `It's longer than ${LIMITS.characters.toLocaleString("en")} characters.` }); continue; }
    try {
      const file = parseFile(path, content);
      // The rules here are about HTML. Saying that a native screen is fine would be wrong.
      if (isNativeFile(file)) unread.push({ file: path, reason: "This is React Native, and these rules are for the web. audit_ui checks it with the mobile rules." }); else parsed.push(file);
    } catch (error) { unread.push({ file: path, reason: `The code couldn't be read: ${(error as Error).message.split("\n")[0]}` }); }
  }
  for (const file of parsed) {
    const report = (rule: RuleId, el: Parsed["elements"][number], draft: Partial<Finding> & { issue: string }) => {
      const info = RULES[rule];
      const evidence = draft.evidence ?? openingTag(file, el);
      findings.push({
        id: "", rule, category: info.category, severity: info.severity, confidence: info.confidence, principle: info.principle, explanation: info.explanation, recommendation: info.recommendation, reference: info.reference,
        ...draft, evidence, file: file.path, line: el.line, column: el.column,
        ...(draft.after && draft.after !== evidence ? { before: evidence, after: draft.after } : { after: undefined }),
      });
    };
    for (const check of checks) check({ file, styles, report });
  }

  // The same problem in the same words is one finding, with a list of places.
  const merged = new Map<string, Finding>();
  for (const f of findings) {
    const key = `${f.rule}|${f.category}|${f.issue}|${f.evidence}`;
    const first = merged.get(key);
    if (first) (first.alsoAt ??= []).push({ file: f.file, line: f.line }); else merged.set(key, f);
  }
  const list = [...merged.values()].sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || RANK[a.severity] - RANK[b.severity] || RANK[a.confidence] - RANK[b.confidence]);
  list.forEach((f, i) => { f.id = `F${i + 1}`; for (const k of Object.keys(f) as (keyof Finding)[]) if (f[k] === undefined) delete f[k]; });
  const counts = Object.fromEntries(CATEGORY_ORDER.map((c) => [c, list.filter((f) => f.category === c).length])) as AuditResult["counts"];
  const elements = parsed.flatMap((p) => p.elements);
  return {
    findings: list, counts, strengths: strengths(parsed, list, styles.vars.size), unread, limits: limits(parsed),
    checked: { files: parsed.length, elements: elements.length, components: parsed.reduce((n, p) => n + p.components.length, 0) },
    summary: summary(counts, parsed.length, unread.length, list),
  };
}

function summary(counts: AuditResult["counts"], files: number, unread: number, list: Finding[]) {
  if (!files) return "None of the files could be read, so nothing was checked.";
  const where = `${files} ${files === 1 ? "file" : "files"} checked.`;
  const left = unread ? ` ${unread} couldn't be read.` : "";
  if (!list.length) return `${where}${left} Nothing to fix was found in the code. The look of the page still needs a person or a screenshot.`;
  const first = list[0];
  const parts = [counts.confirmed && `${counts.confirmed} confirmed`, counts.usability && `${counts.usability} possible usability`, counts.manual && `${counts.manual} to check by hand`, counts.visual && `${counts.visual} visual`].filter(Boolean).join(", ");
  return `${where}${left} Found: ${parts}. ${first.category === "confirmed" ? `Start with ${first.file} line ${first.line}: ${first.issue}` : "None of them is a confirmed accessibility problem."}`;
}

/** Only says what the code shows. */
function strengths(files: Parsed[], findings: Finding[], tokens: number): string[] {
  const all = files.flatMap((f) => f.elements), out: string[] = [];
  const has = (rule: string) => findings.some((f) => f.rule === rule);
  const count = (test: (e: (typeof all)[number]) => boolean) => all.filter(test).length;
  const fields = count((e) => ["input", "select", "textarea"].includes(e.name));
  const buttons = all.filter((e) => e.name === "button");
  const images = count((e) => e.name === "img" || (e.name === "Image" && e.from?.startsWith("next/") === true));
  const heads = count((e) => /^h[1-6]$/.test(e.name));
  if (fields && !has("form-label") && !has("placeholder-only-label")) out.push(`${fields === 1 ? "The field has" : `All ${fields} fields have`} a label.`);
  if (buttons.length && !has("button-name") && !has("click-without-keyboard")) out.push(`Actions use real buttons, and ${buttons.every((b) => nameFromContent(b).text || b.attrs.has("aria-label")) ? "all of them have a name" : "none was found without a name"}.`);
  if (images && !has("image-alt")) out.push(`${images === 1 ? "The image has" : `All ${images} images have`} alt text set.`);
  if (heads > 1 && !has("heading-order") && !has("empty-heading")) out.push("Headings go down one level at a time.");
  if (tokens && !has("token-mismatch") && files.some((f) => /var\(--/.test(f.source))) out.push("Colours come from the project's tokens.");
  if (files.some((f) => /aria-live|role="(status|alert)"/.test(f.source))) out.push("Changes are announced to screen readers.");
  if (all.some((e) => ["nav", "main", "header", "footer"].includes(e.name))) out.push("The page uses landmarks, such as nav and main.");
  return out;
}

function limits(files: Parsed[]): string[] {
  const out = ["Only the code was read. The page wasn't opened, so its look, layout, focus order and behaviour on phones weren't checked."];
  const dynamic = files.reduce((n, f) => n + f.elements.filter((e) => e.dynamicClasses || e.dynamicStyle).length, 0);
  if (dynamic) out.push(`${dynamic} ${dynamic === 1 ? "element gets its" : "elements get their"} styles while the app runs, so ${dynamic === 1 ? "it wasn't" : "they weren't"} checked for contrast or size.`);
  const spread = files.reduce((n, f) => n + f.elements.filter((e) => e.spread && e.native).length, 0);
  if (spread) out.push(`${spread} ${spread === 1 ? "element takes" : "elements take"} {...props}, so ${spread === 1 ? "it" : "they"} may have names or labels that can't be seen here.`);
  if (files.some((f) => f.elements.some((e) => e.classes.some((c) => /^(dark|hover|focus|sm|md|lg):/.test(c))))) out.push("Dark mode, hover and screen-size classes weren't checked for contrast.");
  if (files.some((f) => f.elements.some((e) => !e.native && e.name))) out.push("Components from other files are treated as unknown. Include those files to check them too.");
  return out;
}

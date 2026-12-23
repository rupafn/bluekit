import { auditUi, LIMITS } from "../design/audit/audit.ts";
import { isNativeFile } from "../design/audit/native.ts";
import { parseFile } from "../design/audit/parse.ts";
import type { AuditInput, AuditResult } from "../design/audit/types.ts";
import { auditMobile } from "./audit/audit.ts";
import type { MobileAuditConfig, MobileAuditResult } from "./audit/types.ts";

/** Sends each file to the rules that understand it. A project can have both kinds. */
export function auditAny({ files, tokens, config }: AuditInput & { config?: MobileAuditConfig }): { web: AuditResult | null; mobile: MobileAuditResult | null } {
  const kind = files.map((f) => {
    if (f.lookup) return "other";
    if (!/\.[cm]?[jt]sx?$/.test(f.path) && /\.\w+$/.test(f.path)) return "other";
    if (f.content.length > LIMITS.characters) return "other";
    try { const p = parseFile(f.path, f.content); return isNativeFile(p) ? "native" : p.elements.length ? "web" : "other"; } catch { return "broken"; }
  });
  if (!kind.includes("native")) return { web: auditUi({ files: files.filter((f) => !f.lookup), tokens }), mobile: null };
  // Theme files belong to both, because both look up colours in them.
  const mobile = auditMobile({ files: files.filter((_, i) => kind[i] !== "web"), tokens, config });
  return { web: kind.includes("web") ? auditUi({ files: files.filter((_, i) => kind[i] === "web" || (kind[i] === "other" && /\.(css|scss|pcss)$/.test(files[i].path))), tokens }) : null, mobile };
}

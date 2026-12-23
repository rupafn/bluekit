import type { AuditFile } from "../../design/audit/types.ts";
import { childNodes, isNode, parseModule, type Node } from "../../design/audit/parse.ts";

/** What the app is running on while we read it. Conditions on these can be answered. */
export type Mode = { os: "ios" | "android"; scheme: "light" | "dark" };
/** A value we can be sure of, a choice that depends on something else, or nothing. */
export type Known = string | number | boolean | null | Known[] | { [key: string]: Known } | Choice | Unknown | Func;
export class Unknown { code: string; constructor(code: string) { this.code = code; } }
/** Two values, and the condition between them. */
export class Choice { test: string; yes: Known; no: Known; constructor(test: string, yes: Known, no: Known) { this.test = test; this.yes = yes; this.no = no; } }
export class Func { node: Node; scope: Scope; constructor(node: Node, scope: Scope) { this.node = node; this.scope = scope; } }
export const isObject = (v: Known | undefined): v is { [key: string]: Known } => typeof v === "object" && v !== null && !Array.isArray(v) && !(v instanceof Unknown) && !(v instanceof Choice) && !(v instanceof Func);

type Binding = { node: Node; scope: Scope } | { value: Known };
export type Scope = { names: Map<string, Binding>; parent: Scope | null; module: Module };
export type Module = { path: string; source: string; ast: Node; scope: Scope; exports: Map<string, string>; reexports: string[]; imports: Map<string, { from: string; name: string }> };

const DEPTH = 24;
const fold = (path: string) => path.replace(/\\/g, "/").split("/").reduce<string[]>((out, part) => (part === "." || part === "" ? out : part === ".." ? (out.pop(), out) : [...out, part]), []).join("/");

/** Reads styles and theme values without running anything. What it can't be sure of stays unknown. */
export class Project {
  modules = new Map<string, Module>();
  tokens: Record<string, string>;
  private busy = new Set<string>();
  private work = 0;
  constructor(files: AuditFile[], tokens: Record<string, string> = {}) {
    this.tokens = tokens;
    for (const { path, content } of files) {
      if (!/\.([cm]?[jt]sx?|json)$/.test(path)) continue;
      try {
        const ast = path.endsWith(".json") ? parseModule("x.ts", `export default ${content}`) : parseModule(path, content);
        this.modules.set(fold(path), this.module(fold(path), path.endsWith(".json") ? `export default ${content}` : content, ast));
      } catch { /* The audit says which files couldn't be read. */ }
    }
  }
  private module(path: string, source: string, ast: Node): Module {
    const m: Module = { path, source, ast, scope: null as unknown as Scope, exports: new Map(), reexports: [], imports: new Map() };
    m.scope = { names: new Map(), parent: null, module: m };
    for (const s of ast.body as Node[]) {
      if (s.type === "ImportDeclaration") for (const x of s.specifiers as Node[]) m.imports.set(x.local.name, { from: s.source.value, name: x.type === "ImportDefaultSpecifier" ? "default" : x.type === "ImportNamespaceSpecifier" ? "*" : (x.imported.name ?? x.imported.value) });
      if (s.type === "ExportAllDeclaration") m.reexports.push(s.source.value);
      const d = s.type === "ExportNamedDeclaration" || s.type === "ExportDefaultDeclaration" ? s.declaration : s;
      if (d) this.declare(d, m.scope);
      if (s.type === "ExportNamedDeclaration") {
        if (d?.type === "VariableDeclaration") for (const v of d.declarations as Node[]) if (v.id.type === "Identifier") m.exports.set(v.id.name, v.id.name);
        if (d?.id?.name) m.exports.set(d.id.name, d.id.name);
        for (const x of (s.specifiers ?? []) as Node[]) { const name = x.exported.name ?? x.exported.value; if (s.source) m.imports.set(`export ${name}`, { from: s.source.value, name: x.local.name }); m.exports.set(name, s.source ? `export ${name}` : x.local.name); }
      }
      if (s.type === "ExportDefaultDeclaration") { if (d.id?.name) m.exports.set("default", d.id.name); else { m.scope.names.set("export default", { node: d, scope: m.scope }); m.exports.set("default", "export default"); } }
    }
    return m;
  }
  declare(node: Node, scope: Scope) {
    if (node.type === "VariableDeclaration") for (const v of node.declarations as Node[]) {
      if (!v.init) continue;
      if (v.id.type === "Identifier") scope.names.set(v.id.name, { node: v.init, scope });
      else if (v.id.type === "ObjectPattern") for (const p of v.id.properties as Node[]) {
        if (p.type !== "ObjectProperty" || p.computed) continue;
        const local = p.value.type === "AssignmentPattern" ? p.value.left : p.value;
        if (local.type === "Identifier") scope.names.set(local.name, { node: { type: "MemberExpression", object: v.init, property: p.key, computed: false, start: v.init.start, end: v.init.end, loc: v.init.loc }, scope });
      }
    }
    if (node.type === "FunctionDeclaration" && node.id) scope.names.set(node.id.name, { value: new Func(node, scope) });
  }
  /** Finds "../ui/colors" or "@/ui/colors" among the files we were given. */
  resolve(from: string, spec: string): Module | null {
    const base = spec.startsWith(".") ? fold(`${from.split("/").slice(0, -1).join("/")}/${spec}`) : spec.replace(/^[@~]?\/+|^@\//, "");
    const ends = ["", ".ts", ".tsx", ".js", ".jsx", ".json", "/index.ts", "/index.tsx", "/index.js"];
    for (const end of ends) { const hit = this.modules.get(base.replace(/\.js$/, "") + end) ?? this.modules.get(base + end); if (hit) return hit; }
    if (!spec.startsWith(".") && /^[@~]\//.test(spec)) for (const [path, m] of this.modules) if (ends.some((end) => path.endsWith(`/${base}${end}`))) return m;
    return null;
  }
  exported(m: Module, name: string, mode: Mode, depth: number): Known | undefined {
    const local = m.exports.get(name);
    if (local) return this.name(local, m.scope, mode, depth + 1);
    for (const spec of m.reexports) { const next = this.resolve(m.path, spec), v = next && depth < DEPTH ? this.exported(next, name, mode, depth + 1) : undefined; if (v !== undefined) return v; }
    return undefined;
  }
  name(name: string, scope: Scope, mode: Mode, depth: number): Known {
    if (name === "undefined") return null;
    for (let s: Scope | null = scope; s; s = s.parent) {
      const b = s.names.get(name);
      if (!b) continue;
      if ("value" in b) return b.value;
      const key = `${b.scope.module.path}:${b.node.start}:${b.node.property?.name ?? ""}`;
      if (this.busy.has(key)) return new Unknown(name);
      this.busy.add(key);
      try { return this.read(b.node, b.scope, mode, depth + 1); } finally { this.busy.delete(key); }
    }
    const from = scope.module.imports.get(name);
    if (from) {
      const m = this.resolve(scope.module.path, from.from);
      if (m) { if (from.name === "*") return Object.fromEntries([...m.exports.keys()].map((k) => [k, this.exported(m, k, mode, depth + 1) ?? new Unknown(k)])); return this.exported(m, from.name, mode, depth + 1) ?? new Unknown(name); }
    }
    return this.tokens[name] ?? new Unknown(name);
  }
  /** The value of an expression. */
  read(node: Node | null | undefined, scope: Scope, mode: Mode, depth = 0): Known {
    if (!node) return null;
    const code = () => scope.module.source.slice(node.start, node.end).slice(0, 120), unknown = () => new Unknown(code());
    if (depth > DEPTH || ++this.work > 400_000) return unknown();
    const go = (n: Node | null | undefined, s = scope) => this.read(n, s, mode, depth + 1);
    switch (node.type) {
      case "StringLiteral": case "NumericLiteral": case "BooleanLiteral": return node.value;
      case "NullLiteral": return null;
      case "TSAsExpression": case "TSSatisfiesExpression": case "TSNonNullExpression": case "ParenthesizedExpression": case "JSXExpressionContainer": case "TypeCastExpression": return go(node.expression);
      case "TemplateLiteral": {
        let out = "";
        for (const [i, q] of (node.quasis as Node[]).entries()) { out += q.value.cooked; const e = node.expressions[i]; if (e) { const v = go(e); if (typeof v !== "string" && typeof v !== "number") return unknown(); out += v; } }
        return out;
      }
      case "Identifier": return this.name(node.name, scope, mode, depth);
      case "ArrayExpression": return (node.elements as (Node | null)[]).flatMap((e) => { if (e?.type === "SpreadElement") { const v = go(e.argument); return Array.isArray(v) ? v : [v]; } return [go(e)]; });
      case "ObjectExpression": {
        const out: { [key: string]: Known } = {};
        for (const p of node.properties as Node[]) {
          if (p.type === "SpreadElement") { const v = go(p.argument); if (isObject(v)) Object.assign(out, v); else if (v instanceof Choice) out[`...${Object.keys(out).length}`] = v; else if (v !== null && v !== false) out["..."] = v; continue; }
          const k = p.computed ? go(p.key) : (p.key.name ?? p.key.value);
          if (typeof k !== "string" && typeof k !== "number") { out["..."] = unknown(); continue; }
          out[k] = p.type === "ObjectMethod" ? new Func(p, scope) : go(p.value);
        }
        return out;
      }
      case "ArrowFunctionExpression": case "FunctionExpression": return new Func(node, scope);
      case "UnaryExpression": { const v = go(node.argument); return node.operator === "-" && typeof v === "number" ? -v : node.operator === "!" && typeof v === "boolean" ? !v : unknown(); }
      case "BinaryExpression": {
        const known = this.condition(node, scope, mode, depth);
        if (known !== null) return known;
        const a = go(node.left), b = go(node.right);
        if (typeof a === "number" && typeof b === "number") { switch (node.operator) { case "+": return a + b; case "-": return a - b; case "*": return a * b; case "/": return b ? a / b : unknown(); } }
        if (node.operator === "+" && (typeof a === "string" || typeof b === "string") && [a, b].every((x) => typeof x === "string" || typeof x === "number")) return `${a}${b}`;
        if (/^[!=]==?$/.test(node.operator) && [a, b].every((x) => ["string", "number", "boolean"].includes(typeof x))) return node.operator.startsWith("!") ? a !== b : a === b;
        return unknown();
      }
      case "ConditionalExpression": { const t = this.test(node.test, scope, mode, depth); return t === true ? go(node.consequent) : t === false ? go(node.alternate) : new Choice(scope.module.source.slice(node.test.start, node.test.end), go(node.consequent), go(node.alternate)); }
      case "LogicalExpression": {
        const t = this.test(node.left, scope, mode, depth);
        if (node.operator === "&&") return t === false ? false : t === true ? go(node.right) : new Choice(scope.module.source.slice(node.left.start, node.left.end), go(node.right), false);
        const left = go(node.left);
        return left === null ? go(node.right) : left instanceof Unknown ? unknown() : node.operator === "||" && (left === false || left === "" || left === 0) ? go(node.right) : left;
      }
      case "MemberExpression": case "OptionalMemberExpression": {
        const whole = /(^|\.)StyleSheet\.(absoluteFill|absoluteFillObject|hairlineWidth)$/.exec(scope.module.source.slice(node.start, node.end))?.[2];
        if (whole) return whole === "hairlineWidth" ? 0.5 : { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 };
        const object = go(node.object), k = node.computed ? go(node.property) : node.property.name;
        return this.member(object, k, unknown);
      }
      case "CallExpression": case "OptionalCallExpression": return this.call(node, scope, mode, depth, unknown);
      default: return unknown();
    }
  }
  private member(object: Known, k: Known, unknown: () => Unknown): Known {
    if (object instanceof Choice) return new Choice(object.test, this.member(object.yes, k, unknown), this.member(object.no, k, unknown));
    if (k instanceof Choice) return new Choice(k.test, this.member(object, k.yes, unknown), this.member(object, k.no, unknown));
    if (typeof k !== "string" && typeof k !== "number") return unknown();
    if (isObject(object)) return Object.hasOwn(object, k) ? object[k] : unknown();
    if (Array.isArray(object) && typeof k === "number") return object[k] ?? unknown();
    return unknown();
  }
  private call(node: Node, scope: Scope, mode: Mode, depth: number, unknown: () => Unknown): Known {
    const callee = node.callee, args = node.arguments as Node[], source = scope.module.source.slice(callee.start, callee.end), go = (n: Node) => this.read(n, scope, mode, depth + 1);
    if (/(^|\.)StyleSheet\.(create|flatten)$/.test(source)) { const v = args[0] ? go(args[0]) : null; return Array.isArray(v) ? v : v; }
    if (/(^|\.)StyleSheet\.compose$/.test(source) || source === "Object.assign") return source === "Object.assign" ? args.map(go).reduce<Known>((a, b) => (isObject(a) && isObject(b) ? { ...a, ...b } : unknown()), {}) : args.map(go);
    if (/(^|\.)Platform\.select$/.test(source)) { const v = args[0] ? go(args[0]) : null; if (!isObject(v)) return unknown(); return v[mode.os] ?? v.native ?? v.default ?? null; }
    if (/^(React\.)?useMemo$/.test(source)) { const f = args[0] ? go(args[0]) : null; return f instanceof Func ? this.run(f, [], mode, depth) : unknown(); }
    if (/^(use)?ColorScheme$|(^|\.)useColorScheme$|Appearance\.getColorScheme$/.test(source)) return mode.scheme;
    if (/^Object\.freeze$/.test(source) && args[0]) return go(args[0]);
    if (callee.type === "ArrowFunctionExpression" || callee.type === "FunctionExpression") return this.run(new Func(callee, scope), args.map(go), mode, depth);
    if (callee.type === "Identifier" || callee.type === "MemberExpression") { const f = go(callee); if (f instanceof Func) return this.run(f, args.map(go), mode, depth); }
    return unknown();
  }
  /** Works out what a small function gives back, such as makeStyles(colors). */
  private run(f: Func, args: Known[], mode: Mode, depth: number): Known {
    if (depth > DEPTH) return new Unknown("a deep call");
    const scope: Scope = { names: new Map(), parent: f.scope, module: f.scope.module };
    for (const [i, p] of (f.node.params as Node[]).entries()) {
      const at = p.type === "AssignmentPattern" ? p.left : p, value = args[i] ?? (p.type === "AssignmentPattern" ? this.read(p.right, f.scope, mode, depth + 1) : new Unknown(f.scope.module.source.slice(p.start, p.end)));
      if (at.type === "Identifier") scope.names.set(at.name, { value });
      else if (at.type === "ObjectPattern") for (const q of at.properties as Node[]) if (q.type === "ObjectProperty" && !q.computed) { const local = q.value.type === "AssignmentPattern" ? q.value.left : q.value; if (local.type === "Identifier") scope.names.set(local.name, { value: this.member(value, q.key.name ?? q.key.value, () => new Unknown(local.name)) }); }
    }
    if (f.node.body.type !== "BlockStatement") return this.read(f.node.body, scope, mode, depth + 1);
    return this.block(f.node.body.body as Node[], scope, mode, depth) ?? null;
  }
  private block(body: Node[], scope: Scope, mode: Mode, depth: number): Known | undefined {
    for (const s of body) this.declare(s, scope);
    for (const s of body) {
      if (s.type === "ReturnStatement") return this.read(s.argument, scope, mode, depth + 1);
      if (s.type === "IfStatement") {
        const t = this.test(s.test, scope, mode, depth), of = (n: Node | null) => (n ? this.block(n.type === "BlockStatement" ? n.body : [n], { names: new Map(), parent: scope, module: scope.module }, mode, depth + 1) : undefined);
        if (t === true) { const v = of(s.consequent); if (v !== undefined) return v; continue; }
        if (t === false) { const v = of(s.alternate); if (v !== undefined) return v; continue; }
        if (of(s.consequent) !== undefined) return new Unknown("a condition");
      }
      if (s.type === "SwitchStatement") return new Unknown("a switch");
    }
    return undefined;
  }
  /** true, false, or null if it depends on something we don't know. */
  test(node: Node, scope: Scope, mode: Mode, depth: number): boolean | null {
    const known = this.condition(node, scope, mode, depth);
    if (known !== null) return known;
    const v = this.read(node, scope, mode, depth + 1);
    return v instanceof Unknown || v instanceof Choice ? null : v instanceof Func ? true : Boolean(v);
  }
  private condition(node: Node, scope: Scope, mode: Mode, depth: number): boolean | null {
    if (node.type === "UnaryExpression" && node.operator === "!") { const t = this.test(node.argument, scope, mode, depth + 1); return t === null ? null : !t; }
    if (node.type === "BinaryExpression" && /^[!=]==?$/.test(node.operator)) {
      const [a, b] = [node.left, node.right].map((n: Node) => scope.module.source.slice(n.start, n.end)), flip = node.operator.startsWith("!");
      const other = node.right.type === "StringLiteral" ? node.right.value : node.left.type === "StringLiteral" ? node.left.value : null, subject = node.right.type === "StringLiteral" ? a : b;
      if (typeof other === "string") {
        if (/Platform\.OS$/.test(subject) && /^(ios|android|web|windows|macos)$/.test(other)) return (other === mode.os) !== flip;
        if (/^(light|dark)$/.test(other) && /scheme|theme|appearance|mode/i.test(subject)) return (other === mode.scheme) !== flip;
      }
    }
    if (node.type === "Identifier" && /^(is)?dark(mode)?$/i.test(node.name)) { const own = this.name(node.name, scope, mode, depth + 1); return typeof own === "boolean" ? own : mode.scheme === "dark"; }
    return null;
  }
  /** The names that can be seen from a place in a file: its functions, from the outside in. */
  scopeAt(m: Module, node: Node): Scope {
    let scope = m.scope;
    const visit = (n: Node) => {
      if (n.start > node.start || n.end < node.end) return;
      if (/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|ObjectMethod)$/.test(n.type)) {
        const inner: Scope = { names: new Map(), parent: scope, module: m };
        for (const p of n.params as Node[]) for (const name of patternNames(p)) inner.names.set(name, { value: new Unknown(name) });
        if (n.body.type === "BlockStatement") for (const s of n.body.body as Node[]) this.declare(s, inner);
        scope = inner;
      }
      for (const child of childNodes(n)) visit(child);
    };
    visit(m.ast);
    return scope;
  }
}
function patternNames(p: Node): string[] {
  if (p.type === "Identifier") return [p.name];
  if (p.type === "AssignmentPattern") return patternNames(p.left);
  if (p.type === "RestElement") return patternNames(p.argument);
  if (p.type === "ObjectPattern") return (p.properties as Node[]).flatMap((q) => patternNames(q.type === "RestElement" ? q.argument : q.value));
  if (p.type === "ArrayPattern") return (p.elements as (Node | null)[]).filter(isNode).flatMap(patternNames);
  return [];
}
export { fold };

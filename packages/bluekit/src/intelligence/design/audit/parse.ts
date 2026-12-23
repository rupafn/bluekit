import { parse } from "@babel/parser";

/** Any node of the syntax tree. The parser's own types are far larger than what we use. */
export type Node = { type: string; start: number; end: number; loc: { start: { line: number; column: number } }; [key: string]: any };

export type Value =
  | { kind: "text"; value: string }
  | { kind: "number"; value: number }
  | { kind: "boolean"; value: boolean }
  /** Only known when the code runs. */
  | { kind: "code"; source: string; node: Node };

export type Element = {
  /** "button", "Card" or "Form.Item". Empty for a fragment. */
  name: string;
  /** Starts with a small letter, so it's an HTML element. */
  native: boolean;
  attrs: Map<string, Value>;
  /** Has {...props}, so it may have attributes we can't see. */
  spread: boolean;
  classes: string[];
  /** Some of its classes are only known when the code runs. */
  dynamicClasses: boolean;
  /** Literal values from style={{ … }}. */
  style: Map<string, string>;
  dynamicStyle: boolean;
  children: Element[];
  parent: Element | null;
  /** The element it was passed to as a prop, such as a list with renderItem. */
  host: { el: Element; prop: string } | null;
  /** Text directly inside it. */
  text: string;
  /** Has {something} inside that could be text. */
  dynamicText: boolean;
  /** Which branch of each condition it's in, such as "120:a". */
  branches: string[];
  inLoop: boolean;
  component: Component | null;
  node: Node;
  line: number;
  column: number;
  /** Where it was imported from, for components. */
  from: string | null;
};
export type Component = { name: string; node: Node; line: number };
export type Parsed = {
  path: string;
  source: string;
  roots: Element[];
  elements: Element[];
  components: Component[];
  imports: Map<string, string>;
  ast: Node;
};

export const isNode = (x: unknown): x is Node => typeof x === "object" && x !== null && typeof (x as Node).type === "string";
const SKIP = new Set(["loc", "leadingComments", "trailingComments", "innerComments", "extra", "tokens", "errors", "comments"]);
export function childNodes(node: Node): Node[] {
  const out: Node[] = [];
  for (const key of Object.keys(node)) {
    if (SKIP.has(key)) continue;
    const value = node[key];
    if (Array.isArray(value)) { for (const item of value) if (isNode(item)) out.push(item); }
    else if (isNode(value)) out.push(value);
  }
  return out;
}
export function walk(node: Node, visit: (node: Node) => boolean | void) {
  if (visit(node) === false) return;
  for (const child of childNodes(node)) walk(child, visit);
}

/** Reads a file into a syntax tree. It never runs the code. Throws if the code can't be read. */
export function parseModule(path: string, source: string): Node {
  const typescript = /\.[cm]?tsx?$/.test(path) || !/\.[cm]?jsx?$/.test(path);
  const jsx = !/\.[cm]?ts$/.test(path);
  return parse(source, {
    sourceType: "module", errorRecovery: false, allowReturnOutsideFunction: true, allowUndeclaredExports: true,
    plugins: [...(typescript ? ["typescript" as const] : ["flow" as const]), ...(jsx ? ["jsx" as const] : []), "decorators-legacy" as const],
  }).program as unknown as Node;
}

const JOINERS = new Set(["cn", "clsx", "cx", "classNames", "classnames", "twMerge", "twJoin"]);
const tagName = (node: Node): string => node.type === "JSXIdentifier" ? node.name : node.type === "JSXMemberExpression" ? `${tagName(node.object)}.${tagName(node.property)}` : node.type === "JSXNamespacedName" ? `${node.namespace.name}:${node.name.name}` : "";

export function parseFile(path: string, source: string): Parsed {
  // A bare piece of JSX, such as <button/>, is fine too.
  let ast: Node;
  try { ast = parseModule(path, source); } catch (error) {
    if (!/^\s*</.test(source)) throw error;
    ast = parseModule(path, `<>${source}</>`);
    source = `<>${source}</>`;
  }

  const imports = new Map<string, string>();
  const constants = new Map<string, Node>();
  for (const statement of ast.body as Node[]) {
    if (statement.type === "ImportDeclaration") for (const s of statement.specifiers) imports.set(s.local.name, statement.source.value);
    const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    if (declaration?.type === "VariableDeclaration" && declaration.kind === "const")
      for (const d of declaration.declarations) if (d.id.type === "Identifier" && d.init) constants.set(d.id.name, d.init);
  }

  function valueOf(node: Node | null | undefined, depth = 0): Value {
    if (!node) return { kind: "boolean", value: true };
    if (node.type === "JSXExpressionContainer") return valueOf(node.expression, depth);
    if (node.type === "TSAsExpression" || node.type === "TSSatisfiesExpression" || node.type === "ParenthesizedExpression") return valueOf(node.expression, depth);
    if (node.type === "StringLiteral") return { kind: "text", value: node.value };
    if (node.type === "NumericLiteral") return { kind: "number", value: node.value };
    if (node.type === "BooleanLiteral") return { kind: "boolean", value: node.value };
    if (node.type === "UnaryExpression" && node.operator === "-" && node.argument.type === "NumericLiteral") return { kind: "number", value: -node.argument.value };
    if (node.type === "TemplateLiteral" && !node.expressions.length) return { kind: "text", value: node.quasis[0].value.cooked };
    if (node.type === "Identifier" && constants.has(node.name) && depth < 3) {
      const known = valueOf(constants.get(node.name), depth + 1);
      if (known.kind !== "code") return known;
    }
    return { kind: "code", source: source.slice(node.start, node.end), node };
  }
  /** The classes we can be sure of. */
  function classesOf(node: Node | null | undefined, depth = 0): { sure: string[]; dynamic: boolean } {
    if (!node) return { sure: [], dynamic: false };
    if (node.type === "JSXExpressionContainer") return classesOf(node.expression, depth);
    const value = valueOf(node);
    if (value.kind === "text") return { sure: value.value.split(/\s+/).filter(Boolean), dynamic: false };
    if (node.type === "CallExpression" && node.callee.type === "Identifier" && JOINERS.has(node.callee.name) && depth < 4) {
      const parts = (node.arguments as Node[]).map((a) => classesOf(a, depth + 1));
      return { sure: parts.flatMap((p) => p.sure), dynamic: parts.some((p) => p.dynamic) };
    }
    if (node.type === "TemplateLiteral") return { sure: (node.quasis as Node[]).flatMap((q, i, all) => {
      const words = (q.value.cooked as string).split(/\s+/);
      // The words touching ${…} may only be part of a class.
      if (i > 0 && words[0]) words.shift();
      if (i < all.length - 1 && words.at(-1)) words.pop();
      return words.filter(Boolean);
    }), dynamic: true };
    return { sure: [], dynamic: true };
  }

  const elements: Element[] = [];
  const roots: Element[] = [];
  const components: Component[] = [];
  type Context = { parent: Element | null; host?: Element["host"]; branches: string[]; inLoop: boolean; component: Component | null };

  function element(node: Node, context: Context) {
    const opening = node.openingElement ?? null;
    const name = opening ? tagName(opening.name) : "";
    const attrs = new Map<string, Value>();
    const el: Element = {
      name, native: /^[a-z]/.test(name), attrs, spread: false, classes: [], dynamicClasses: false, style: new Map(), dynamicStyle: false, children: [], parent: context.parent, host: context.parent ? null : context.host ?? null,
      text: "", dynamicText: false, branches: context.branches, inLoop: context.inLoop, component: context.component, node, line: node.loc.start.line, column: node.loc.start.column + 1, from: imports.get(name.split(".")[0]) ?? null,
    };
    for (const attribute of (opening?.attributes ?? []) as Node[]) {
      if (attribute.type === "JSXSpreadAttribute") { el.spread = true; continue; }
      const key = tagName(attribute.name);
      attrs.set(key, valueOf(attribute.value));
      if (key === "className" || key === "class") {
        const { sure, dynamic } = classesOf(attribute.value);
        el.classes = sure; el.dynamicClasses = dynamic;
      }
      if (key === "style") {
        const object = attribute.value?.expression;
        if (object?.type === "ObjectExpression") for (const p of object.properties as Node[]) {
          const v = p.type === "ObjectProperty" && !p.computed ? valueOf(p.value) : null;
          const prop = p.key?.name ?? p.key?.value;
          if (v && v.kind !== "code" && prop) el.style.set(prop, v.kind === "number" ? `${v.value}` : String(v.value)); else el.dynamicStyle = true;
        } else el.dynamicStyle = true;
      }
      // Elements passed as props, such as icon={<Plus />}, are checked on their own.
      if (attribute.value && key !== "className") visit(attribute.value, { ...context, parent: null, host: { el, prop: key } });
    }
    (context.parent ? context.parent.children : roots).push(el);
    elements.push(el);
    for (const child of node.children as Node[]) {
      if (child.type === "JSXText") el.text += child.value.replace(/\s+/g, " ");
      else if (child.type === "JSXExpressionContainer") {
        const value = child.expression.type === "JSXEmptyExpression" ? null : valueOf(child.expression);
        if (value && (value.kind === "text" || value.kind === "number")) el.text += value.value;
        else if (value?.kind === "code") {
          const before = elements.length;
          visit(child.expression, { ...context, parent: el });
          // Code with no element in it may be text.
          if (elements.length === before || /\?|\|\|/.test(value.source)) el.dynamicText = true;
        }
      } else visit(child, { ...context, parent: el });
    }
    el.text = el.text.trim();
  }

  function visit(node: Node, context: Context) {
    if (node.type === "JSXElement" || node.type === "JSXFragment") return element(node, context);
    if (node.type === "ConditionalExpression") {
      visit(node.test, context);
      visit(node.consequent, { ...context, branches: [...context.branches, `${node.start}:a`] });
      visit(node.alternate, { ...context, branches: [...context.branches, `${node.start}:b`] });
      return;
    }
    if (node.type === "IfStatement") {
      visit(node.test, context);
      visit(node.consequent, { ...context, branches: [...context.branches, `${node.start}:a`] });
      if (node.alternate) visit(node.alternate, { ...context, branches: [...context.branches, `${node.start}:b`] });
      return;
    }
    if (node.type === "LogicalExpression") { visit(node.left, context); return visit(node.right, { ...context, branches: [...context.branches, `${node.start}:a`] }); }
    if (node.type === "ReturnStatement" && node.argument) return visit(node.argument, { ...context, branches: [...context.branches, `return-${context.component?.node.start ?? 0}:${node.start}`] });
    if (node.type === "CallExpression" && node.callee.type === "MemberExpression" && /^(map|flatMap|from)$/.test(node.callee.property.name ?? "")) context = { ...context, inLoop: true };

    let component = context.component;
    const declare = (name: string | undefined, body: Node) => { if (name && /^[A-Z]/.test(name)) { component = { name, node: body, line: body.loc.start.line }; components.push(component); } };
    if (node.type === "FunctionDeclaration") declare(node.id?.name, node);
    if (node.type === "VariableDeclarator" && node.id.type === "Identifier" && node.init) {
      const init = node.init.type === "CallExpression" ? node.init.arguments[0] : node.init;
      if (init && /^(ArrowFunctionExpression|FunctionExpression)$/.test(init.type)) declare(node.id.name, init);
    }
    if (component !== context.component) context = { ...context, component, parent: null, host: null };
    for (const child of childNodes(node)) visit(child, context);
  }
  visit(ast, { parent: null, branches: [], inLoop: false, component: null });
  // A component with no elements is only a function whose name starts with a capital.
  return { path, source, roots, elements, components: components.filter((c) => elements.some((e) => e.component === c)), imports, ast };
}

/** Text we can see, including inside native children. unknown is true if a component or code could add more. */
export function nameFromContent(el: Element): { text: string; unknown: boolean; icons: Element[] } {
  let text = el.text, unknown = el.dynamicText;
  const icons: Element[] = [];
  for (const child of el.children) {
    if (hidden(child)) { if (isIcon(child)) icons.push(child); continue; }
    if (isIcon(child)) {
      const label = child.attrs.get("aria-label") ?? child.attrs.get("title");
      if (label) { if (label.kind === "text") text += label.value; else unknown = true; }
      else if (child.children.some((c) => c.name === "title")) unknown = true;
      else icons.push(child);
      continue;
    }
    const label = child.attrs.get("aria-label") ?? (child.name === "img" || child.name === "Image" ? child.attrs.get("alt") : undefined);
    if (label) { if (label.kind === "text") text += label.value; else unknown = true; continue; }
    if (!child.native && child.name !== "" && !child.children.length && !child.text) { unknown = true; continue; }
    const inner = nameFromContent(child);
    text += inner.text; unknown ||= inner.unknown || (child.spread && !child.native); icons.push(...inner.icons);
  }
  return { text: text.trim(), unknown, icons };
}
const hidden = (el: Element) => { const v = el.attrs.get("aria-hidden"); return (v?.kind === "boolean" && v.value) || (v?.kind === "text" && v.value === "true"); };
const ICONS = /^(lucide-react|react-icons|@heroicons\/|@tabler\/icons|@phosphor-icons\/|phosphor-react|@radix-ui\/react-icons|@mui\/icons-material|react-feather|@fortawesome\/)/;
export const isIcon = (el: Element) => el.name === "svg" || (el.from !== null && ICONS.test(el.from)) || (!el.native && /Icon$/.test(el.name));
export const isKnownIcon = (el: Element) => el.name === "svg" || (el.from !== null && ICONS.test(el.from));

export function* ancestors(el: Element) { for (let at = el.parent; at; at = at.parent) yield at; }
/** False if the two can never be on the page together. */
export function canMeet(a: Element, b: Element) {
  for (const x of a.branches) { const [id, side] = x.split(":"); if (b.branches.some((y) => y.startsWith(`${id}:`) && y !== `${id}:${side}`)) return false; }
  return true;
}

import type { MotionProp } from "./types.ts";

type Item = { name: string; props: MotionProp[]; inside?: string; /** Attributes written as they are, such as onSubmit={…}. */ wire?: string[] };
const print = (value: unknown): string => {
  if (Array.isArray(value)) { const list = value.map(print); return list.join(", ").length < 70 ? `[${list.join(", ")}]` : `[\n${list.map((v) => `    ${v.replaceAll("\n", "\n  ")},\n`).join("")}  ]`; }
  if (value && typeof value === "object") { const list = Object.entries(value).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : JSON.stringify(k)}: ${print(v)}`); return list.join(", ").length < 90 ? `{ ${list.join(", ")} }` : `{\n${list.map((v) => `    ${v.replaceAll("\n", "\n  ")},\n`).join("")}  }`; }
  return JSON.stringify(value);
};
const attribute = (name: string, value: unknown) =>
  value === true ? name : typeof value === "string" && !/["\n\\{}]/.test(value) ? `${name}="${value}"` : `${name}={${print(value)}}`;

/** The JSX for a set of values. It leaves out everything that's the same as the default, so the code stays short. */
export function motionCode({ name, props, inside, wire = [] }: Item, values: Record<string, unknown>) {
  const { fontSize, style, children, ...rest } = values as Record<string, unknown> & { style?: Record<string, unknown> };
  // Words between the tags read better than a children attribute.
  const words = typeof children === "string" ? (/[{}<>\n]/.test(children) ? `{${JSON.stringify(children)}}` : children) : undefined, body = inside ?? words;
  const all: Record<string, unknown> = { ...rest };
  if (fontSize || style) all.style = { ...style, ...(fontSize ? { fontSize } : {}) };
  const list = Object.entries(all).filter(([key, value]) => {
    if (value === undefined || value === "") return false;
    const prop = props.find((p) => p.name === key);
    return key === "style" || Boolean(prop && (prop.required || JSON.stringify(prop.default) !== JSON.stringify(value)) && !(value === false && prop.default === undefined));
  }).map(([key, value]) => attribute(key, value)).concat(wire);
  const one = list.length ? ` ${list.join(" ")}` : "", many = list.length ? `\n${list.map((line) => `  ${line}`).join("\n")}\n` : "";
  const short = one.length < 64 && !one.includes("\n");
  if (!body) return short ? `<${name}${one} />` : `<${name}${many}/>`;
  if (words && short && !inside) return `<${name}${one}>${words}</${name}>`;
  return `<${name}${short ? one : many}>\n  ${body.replaceAll("\n", "\n  ")}\n</${name}>`;
}
export const motionImport = (id: string, name: string) => `import { ${name} } from "@/components/bluekit/${id}";`;

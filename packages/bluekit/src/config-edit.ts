import { isDeepStrictEqual } from "node:util";
import { findNodeAtLocation, parse as parseJson, parseTree, printParseErrorCode, stripComments, type Node, type ParseError } from "jsonc-parser";
import { parse as parseToml } from "smol-toml";
import type { Place } from "./clients.ts";

/** The command an agent runs to start BlueKit. */
export type Run = { command: string; args: string[] };
type Entry = Record<string, unknown>;
type Data = Record<string, any>;
export type Edit =
  | { status: "added" | "updated"; text: string; /** What was there before. */ was?: string; /** Settings of theirs that stay on the entry. */ kept: string[]; others: string[] }
  | { status: "same"; off: boolean }
  | { status: "left"; why: string };

const NAME = "bluekit";
/** Windows sometimes needs "cmd /c" in front. That's the same command. */
export const words = (entry: Entry) => { const all = [entry.command, ...(Array.isArray(entry.args) ? entry.args : [])].map(String); return /^cmd(\.exe)?$/i.test(all[0]) && /^\/c$/i.test(all[1] ?? "") ? all.slice(2) : all; };
/** Whether an entry starts BlueKit, in this version or an older one, so it's safe to update. */
export const startsBlueKit = (entry: unknown, name: string): entry is Entry => typeof entry === "object" && entry !== null && words(entry as Entry).some((w) => w === name || w.startsWith(`${name}@`) || /[\\/]bluekit[\\/]bin[\\/]bluekit\.mjs$/.test(w));
const sameCommand = (entry: Entry, run: Run, name: string) => isDeepStrictEqual(words(entry).map((w) => (w === `${name}@latest` ? name : w)), [run.command, ...run.args]);
/** The order people expect: type, then the command, then the rest. */
const ordered = ({ type, ...rest }: Entry, run: Run): Entry => ({ ...(type === undefined ? {} : { type }), ...run, ...rest });
export const isOff = (entry: Entry) => entry.enabled === false || entry.disabled === true;
export const isObject = (value: unknown): value is Data => typeof value === "object" && value !== null && !Array.isArray(value);

function read(text: string, format: Place["format"]): Data {
  if (format === "toml") {
    try { return structuredClone(parseToml(text)) as Data; /* As plain objects, so they can be compared. */ } catch (error) { throw new Error(`It isn't valid TOML${(error as { line?: number }).line ? ` (line ${(error as { line: number }).line})` : ""}. Fix that first, then run this again.`); }
  }
  const errors: ParseError[] = [], data = text.trim() ? parseJson(text, errors, { allowTrailingComma: true }) : {};
  if (errors.length) throw new Error(`It isn't valid JSON (line ${text.slice(0, errors[0].offset).split(/\r\n|\n/).length}, ${printParseErrorCode(errors[0].error).replace(/([A-Z])/g, " $1").trim().toLowerCase()}). Fix that first, then run this again.`);
  if (!isObject(data)) throw new Error("It doesn't hold a settings object.");
  return data;
}
/** Everything in a file except BlueKit's own entry. */
function without(data: Data, key: string): Data {
  const { [key]: servers, ...rest } = data;
  if (!isObject(servers)) return rest;
  const { [NAME]: _, ...others } = servers;
  return Object.keys(others).length ? { ...rest, [key]: others } : rest;
}

/** Finds BlueKit's entry in a file's text. Broken files count as not having one. */
export function currentEntry(text: string | null, { format, key }: Pick<Place, "format" | "key">): unknown {
  try { return text === null ? undefined : read(text.replace(/^\uFEFF/, ""), format)[key]?.[NAME]; } catch { return undefined; }
}
export function isCurrent(entry: unknown, run: Run, name: string) { return startsBlueKit(entry, name) && sameCommand(entry, run, name) && !isOff(entry); }

/**
 * Adds BlueKit to a settings file, or updates its entry. It changes the text in place, so comments, order and spacing stay.
 * Before giving back the new text it reads it again, and gives up unless BlueKit's entry is the only thing that differs.
 */
export function editConfig(before: string | null, { format, key, extra }: Pick<Place, "format" | "key" | "extra">, run: Run, name: string): Edit {
  const mark = before?.startsWith("\uFEFF") ? "\uFEFF" : "", text = (before ?? "").slice(mark.length);
  let data: Data;
  try { data = read(text, format); } catch (error) { return { status: "left", why: (error as Error).message }; }
  const servers = data[key];
  if (servers !== undefined && !isObject(servers)) return { status: "left", why: `Its ${key} isn't a list of named servers, so BlueKit can't add to it.` };
  const now: unknown = servers?.[NAME];
  if (now !== undefined && !startsBlueKit(now, name)) return { status: "left", why: `It already has a different server called ${NAME}. Rename or remove that one first.` };
  const missing = Object.fromEntries(Object.entries(extra).filter(([field]) => now?.[field] === undefined));
  if (now && sameCommand(now, run, name) && !("type" in missing)) return { status: "same", off: isOff(now) };

  const set = ordered(missing, run), eol = text.includes("\r\n") ? "\r\n" : "\n";
  let after: string;
  try { after = format === "json" ? editJson(text, key, now, set, eol) : editToml(text, now, set, eol); } catch { return { status: "left", why: "BlueKit couldn't find a safe place to change it." }; }
  let check: Data;
  try { check = read(after, format); } catch { return { status: "left", why: "BlueKit couldn't change it without breaking it." }; }
  if (!isDeepStrictEqual(check[key]?.[NAME], { ...now, ...set }) || !isDeepStrictEqual(without(check, key), without(data, key))) return { status: "left", why: "BlueKit couldn't change it without touching something else." };
  return {
    status: now ? "updated" : "added", text: mark + after, was: now && [now.command, ...(Array.isArray(now.args) ? now.args : [])].join(" "),
    kept: Object.keys(now ?? {}).filter((field) => !(field in set)), others: Object.keys(servers ?? {}).filter((server) => server !== NAME),
  };
}

/** JSON the way people write it, with a short list on one line. */
const print = (value: unknown, unit: string) => JSON.stringify(value, null, unit).replace(/\[\s+("[^[\]{}]*?")\s+\]/g, (_, list: string) => `[${list.replace(/\s*\n\s*/g, " ")}]`);
/** Adds one setting after the last one in an object. Everything already there stays exactly as it is, comments included. */
function addTo(text: string, object: Node, name: string, value: unknown, unit: string, eol: string) {
  const open = object.offset, close = open + object.length - 1, last = object.children?.at(-1);
  const lineStart = (at: number) => text.lastIndexOf("\n", at - 1) + 1, space = (at: number) => text.slice(lineStart(at), at).match(/^[ \t]*/)![0];
  const from = last ? last.offset + last.length : open + 1, tail = text.slice(from, close), full = tail.trimEnd();
  if (last && !text.slice(open, close).includes("\n")) return `${text.slice(0, from)}, ${JSON.stringify(name)}: ${JSON.stringify(value)}${text.slice(from)}`;
  const outer = space(close), inner = last && /^[ \t]*$/.test(text.slice(lineStart(last.offset), last.offset)) ? space(last.offset) : outer + unit;
  const comma = stripComments(tail).includes(","), entry = `${JSON.stringify(name)}: ${print(value, unit)}`.split("\n").join(eol + inner), rest = tail.slice(full.length);
  return `${text.slice(0, from)}${last && !comma ? "," : ""}${full}${eol}${inner}${entry}${comma ? "," : ""}${rest.includes("\n") ? rest : eol + outer}${text.slice(close)}`;
}
function editJson(text: string, key: string, now: Entry | undefined, set: Entry, eol: string) {
  if (!text.trim()) return print({ [key]: { [NAME]: set } }, "  ").replaceAll("\n", eol) + eol;
  const unit = text.match(/\n([ \t]+)[^\s/*]/)?.[1] ?? "  ";
  const at = (from: string, path: string[]) => { const tree = parseTree(from, [], { allowTrailingComma: true }); return tree && (path.length ? findNodeAtLocation(tree, path) : tree); };
  if (!now) { const servers = at(text, [key]); return servers ? addTo(text, servers, NAME, set, unit, eol) : addTo(text, at(text, [])!, key, { [NAME]: set }, unit, eol); }
  return Object.entries(set).reduce((all, [field, value]) => {
    const old = at(all, [key, NAME, field]);
    if (!old) return addTo(all, at(all, [key, NAME])!, field, value, unit, eol);
    return isDeepStrictEqual(now[field], value) ? all : all.slice(0, old.offset) + print(value, unit).replaceAll("\n", eol) + all.slice(old.offset + old.length);
  }, text);
}
function editToml(text: string, now: Entry | undefined, set: Entry, eol: string) {
  const lines = Object.entries(set).map(([field, value]) => [field, `${field} = ${Array.isArray(value) ? `[${value.map((v) => JSON.stringify(v)).join(", ")}]` : JSON.stringify(value)}`] as const);
  if (!now) return `${text}${text && !text.endsWith("\n") ? eol : ""}${text.trim() ? eol : ""}[mcp_servers.${NAME}]${eol}${lines.map(([, line]) => line).join(eol)}${eol}`;
  const head = /^[ \t]*\[[ \t]*mcp_servers[ \t]*\.[ \t]*(?:bluekit|"bluekit"|'bluekit')[ \t]*\][^\n]*(?:\n|$)/m.exec(text);
  if (!head) throw new Error("It's written another way.");
  const from = head.index + head[0].length, next = text.slice(from).search(/^[ \t]*\[/m), to = next < 0 ? text.length : from + next;
  let block = text.slice(from, to), added = "";
  for (const [field, line] of lines) {
    const old = new RegExp(`^([ \\t]*)${field}[ \\t]*=[ \\t]*(?:\\[[^\\]]*\\]|"[^"\\n]*"|'[^'\\n]*'|[^\\s#]+)`, "m");
    if (old.test(block)) block = block.replace(old, (_, space) => space + line); else added += line + eol;
  }
  return `${text.slice(0, from)}${head[0].endsWith("\n") ? "" : eol}${added}${block}${text.slice(to)}`;
}

/** What to paste by hand. */
export const snippet = ({ format, key, extra }: Pick<Place, "format" | "key" | "extra">, run: Run) => (format === "json" ? editJson("", key, undefined, ordered(extra, run), "\n") : editToml("", undefined, ordered(extra, run), "\n")).trimEnd();

/** Everything a settings file says about MCP servers. Throws, in plain words, if the file is broken. */
export function readServers(text: string, { format, key }: Pick<Place, "format" | "key">): { data: Data; servers: Data; /** BlueKit is written twice under the same name. Only the last one counts. */ twice: boolean } {
  const plain = text.replace(/^\uFEFF/, ""), data = read(plain, format), servers = data[key];
  if (servers !== undefined && !isObject(servers)) throw new Error(`Its ${key} isn't a list of named servers.`);
  const tree = format === "json" ? parseTree(plain, [], { allowTrailingComma: true }) : undefined, list = tree && findNodeAtLocation(tree, [key]);
  return { data, servers: servers ?? {}, twice: (list?.children ?? []).filter((c) => c.children?.[0].value === NAME).length > 1 };
}

/** Takes one setting out of an object's text, with its comma. */
function cut(text: string, setting: Node) {
  let from = setting.offset, to = from + setting.length;
  const after = text.slice(to).match(/^\s*,/);
  if (after) to += after[0].length;
  else { const before = text.slice(0, from).match(/,(\s*)$/); if (before) { const at = from - before[0].length; text = text.slice(0, at) + text.slice(at + 1); from--; to--; } }
  // Take the whole line too, if nothing else is on it.
  const start = text.lastIndexOf("\n", from - 1) + 1, rest = text.slice(to).match(/^[ \t]*(?:\/\/[^\n]*)?(?:\r?\n)/);
  if (rest && !text.slice(start, from).trim()) return text.slice(0, start) + text.slice(to + rest[0].length);
  return text.slice(0, from) + text.slice(to).replace(after ? /^[ \t]+/ : /^/, "");
}
/**
 * Removes entries that BlueKit doesn't need, given as the path to each one. A path to an entry that's written twice removes all but the last.
 * Like editConfig, it reads the result again and gives up unless those entries are the only things that went. Null means it gave up.
 */
export function removeEntries(before: string, format: Place["format"], paths: string[][]): string | null {
  const mark = before.startsWith("\uFEFF") ? "\uFEFF" : "";
  let text = before.slice(mark.length);
  try {
    const wanted = structuredClone(read(text, format));
    for (const path of paths) {
      const name = path.at(-1)!;
      if (format === "toml") {
        const key = (part: string) => `(?:${part}|"${part}"|'${part}')`.replace(/[.*+^$]/g, "\\$&"), head = new RegExp(`^[ \\t]*\\[[ \\t]*mcp_servers[ \\t]*\\.[ \\t]*${key(name)}[ \\t]*(?:\\.[^\\]]*)?\\]`);
        let inside = false; const kept: string[] = [], held: string[] = [];
        for (const line of text.split(/(?<=\n)/)) {
          if (/^[ \t]*\[/.test(line)) { inside = head.test(line); if (!inside) kept.push(...held); held.length = 0; }
          // Comments just above the next part belong to that part.
          if (!inside) kept.push(line); else if (/^\s*(#.*)?\s*$/.test(line)) held.push(line); else held.length = 0;
        }
        text = kept.join("");
        delete wanted.mcp_servers[name];
      } else {
        const list = findNodeAtLocation(parseTree(text, [], { allowTrailingComma: true })!, path.slice(0, -1))!;
        const all = list.children!.filter((c) => c.children?.[0].value === name), twins = all.length > 1;
        for (const setting of (twins ? all.slice(0, -1) : all).reverse()) text = cut(text, setting);
        if (!twins) delete path.slice(0, -1).reduce((at: Data, part) => at[part], wanted)[name];
      }
    }
    return isDeepStrictEqual(read(text, format), wanted) ? mark + text : null;
  } catch { return null; }
}

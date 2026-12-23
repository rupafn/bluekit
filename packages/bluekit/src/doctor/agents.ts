import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { claudeUserFile, client, clientIds, type ClientId, type Place } from "../clients.ts";
import { editConfig, isObject, isOff, readServers, removeEntries, snippet, startsBlueKit, words } from "../config-edit.ts";
import { isInside, read, real } from "../init.ts";
import { onPath } from "./environment.ts";
import type { Check, Context, Findings, Repair } from "./types.ts";

type Entry = Record<string, any>;
type File = {
  path: string; place: Place; personal: boolean; ids: ClientId[]; text: string | null;
  /** What's wrong with the whole file. */
  broken?: string;
  entry?: Entry; twice: boolean;
  /** Other names in this file that also start BlueKit. */
  copies: string[];
  /** BlueKit's entry is really another program. */
  other: boolean;
  data?: Record<string, any>;
};

/** Paths people can read, without their user name in them. */
export const shortPath = (path: string, folder: string) => (isInside(path, folder) ? relative(folder, path).split(sep).join("/") || "." : isInside(path, homedir()) ? join("~", relative(homedir(), path)) : path);

function openFile(path: string, place: Place, personal: boolean, name: string): File {
  const file: File = { path, place, personal, ids: [], text: null, twice: false, copies: [], other: false };
  try {
    file.text = read(path);
    if (file.text === null) return file;
    const { data, servers, twice } = readServers(file.text, place);
    const { bluekit, ...rest } = servers;
    Object.assign(file, { data, twice, entry: startsBlueKit(bluekit, name) ? bluekit : undefined, other: bluekit !== undefined && !startsBlueKit(bluekit, name), copies: Object.keys(rest).filter((key) => startsBlueKit(rest[key], name)) });
  } catch (error) { file.broken = file.text === null ? "It can't be read." : (error as Error).message; }
  return file;
}

/** What's wrong with the command in an entry, or null. It only reads the command. It never runs it. */
export function judge(entry: Entry, { name, version, run }: Pick<Context, "name" | "version" | "run">, folder: string, personal: boolean): { status: "FAIL" | "WARNING" | "UNVERIFIED"; title: string; detail?: string; fix?: string; repairable: boolean } | null {
  const all = words(entry), program = all.find((w) => /[\\/]bluekit\.mjs$/.test(w));
  if (program) {
    const path = isAbsolute(program) ? program : resolve(folder, program);
    if (!existsSync(path)) return { status: "FAIL", title: "points to a copy of BlueKit that isn't there", detail: shortPath(path, folder), repairable: true };
    if (isAbsolute(program) && !personal && run.command === "npx" && existsSync(join(folder, ".git"))) return { status: "WARNING", title: "uses a path that only works on this computer", detail: shortPath(path, folder), repairable: true };
    return null;
  }
  const at = all.findIndex((w) => w === name || w.startsWith(`${name}@`)), wanted = all[at].slice(name.length + 1), starter = basename(all[0]).replace(/\.(cmd|exe)$/i, "");
  if (starter === "npx") {
    if (!all.slice(1, at).some((w) => w === "-y" || w === "--yes")) return { status: "FAIL", title: "is missing -y, so npx stops to ask a question that nobody sees", detail: all.join(" "), repairable: true };
    if (!onPath("npx")) return { status: "FAIL", title: "needs npx, which isn't on this terminal's path", fix: "npx comes with Node.js. Install Node.js again from https://nodejs.org, then open a new terminal.", repairable: false };
  }
  if (!/^(npx|pnpm|pnpx|yarn|bun|bunx)$/.test(starter)) return { status: "UNVERIFIED", title: "is started by a command that BlueKit doesn't know", detail: "It wasn't run, because it could be anything.", fix: "Check in your agent that bluekit is connected.", repairable: false };
  if (/^\d/.test(wanted) && wanted !== version) return { status: "WARNING", title: `is fixed to version ${wanted}, and this is ${version}`, detail: "It stays on that version until you change it.", repairable: true };
  return null;
}

export function checkAgents(context: Context, folder: string): Findings & { ports: number[]; configured: ClientId[] } {
  const { name, run, me } = context, checks: Check[] = [], repairs: Repair[] = [], ports: number[] = [], configured: ClientId[] = [];
  const add = (id: string, status: Check["status"], title: string, more: Partial<Check> = {}) => checks.push({ id, group: "mcp", status, title, ...more });
  const show = (path: string) => shortPath(path, folder), files = new Map<string, File>();
  const open = (id: ClientId, path: string, place: Place, personal: boolean) => {
    const file = files.get(path) ?? openFile(path, place, personal, name);
    files.set(path, file); if (!file.ids.includes(id)) file.ids.push(id);
    return file;
  };
  const names = (file: File) => file.ids.map((id) => client(id).title).join(", ");
  /** A repair has to leave links alone that lead out of the project. */
  const canWrite = (file: File) => file.personal || isInside(real(file.path), folder);
  const offer = (id: string, issue: string, change: string, file: File, after: string, preview: string[]) => { repairs.push({ id, issue, change, files: [{ path: file.path, before: file.text, after, personal: file.personal }], preview }); return id; };

  // Everything each agent reads, the one that wins first.
  const agents = clientIds.map((id) => {
    const about = client(id), project = open(id, join(folder, about.project.file), about.project, false), user = open(id, about.user().file, about.user(), true);
    const older = about.older && existsSync(join(folder, about.older.file)) ? open(id, join(folder, about.older.file), about.older, false) : null;
    const hidden = id === "claude" ? user.data?.projects?.[folder]?.mcpServers?.bluekit : undefined;
    const signs = about.signs.some((s) => existsSync(join(folder, s))) || (id !== "vscode" && project.text !== null), installed = about.installed().some((p) => existsSync(p)), found = [project, older, user].filter((f) => f !== null);
    return { id, about, project, older, user, hidden: startsBlueKit(hidden, name) ? (hidden as Entry) : undefined, signs, installed, active: found.find((f) => f.entry), used: signs || installed || found.some((f) => f.entry && (f.personal || id !== "vscode")) };
  });

  const used = agents.filter((a) => a.used), mine = new Set(used.map((a) => a.id));
  for (const file of files.values()) {
    file.ids = file.ids.filter((id) => mine.has(id));
    if (!file.ids.length) continue;
    const at = show(file.path);
    if (file.broken) { add(`config-valid:${at}`, "FAIL", `${at} can't be read by ${names(file)}`, { detail: file.broken.replace(/ Fix that first.*$/, ""), fix: `Open ${at} and fix it. ${file.place.format === "json" ? "A missing or extra comma is the usual cause." : ""}`.trim() }); continue; }
    if (file.other) add(`config-name:${at}`, "FAIL", `${at} has a different server called bluekit`, { detail: "BlueKit leaves it alone.", fix: `Rename or remove it, then run: ${me} init --client ${file.ids[0]}` });
    if (file.twice || file.copies.length) {
      const extra = file.entry ? file.copies : file.copies.slice(1), paths = [...extra.map((n) => [file.place.key, n]), ...(file.twice ? [[file.place.key, "bluekit"]] : [])];
      const after = file.text !== null && paths.length && canWrite(file) ? removeEntries(file.text, file.place.format, paths) : null, issue = `BlueKit is in ${at} more than once`;
      if (paths.length) add(`config-duplicate:${at}`, "WARNING", issue, {
        detail: [extra.length && `Also under ${extra.join(", ")}.`, file.twice && "The name bluekit is written twice, and only the last one counts."].filter(Boolean).join(" "),
        fix: `Keep one and remove the rest. Agents would start BlueKit once for each.`,
        repair: after === null ? undefined : offer(`remove-duplicates:${at}`, issue, "Removes the extra entries. The one called bluekit stays.", file, after, extra.length ? extra.map((n) => `- ${n}`) : ["- the first bluekit entry"]),
      });
    }
  }

  for (const { id, about, project, user, hidden, active } of used) {
    const { title } = about;
    if (hidden) {
      // Claude Code's private entry for one project wins over the others.
      const problem = judge(hidden, context, folder, true), better = project.entry ?? user.entry, clash = Boolean(better && words(hidden).join(" ") !== words(better).join(" "));
      if (problem || clash) {
        const after = user.text !== null && better ? removeEntries(user.text, "json", [["projects", folder, "mcpServers", "bluekit"]]) : null, issue = problem ? `${title}'s private entry for this project ${problem.title}` : `${title} has a private BlueKit entry for this project, and uses it instead of the other one`;
        add("claude-private", problem?.status ?? "WARNING", issue, { detail: `${show(user.path)} runs: ${words(hidden).join(" ")}`, fix: "Remove it with: claude mcp remove bluekit --scope local", repair: after === null ? undefined : offer("remove-claude-private", issue, `Removes only that entry. ${title} then uses the one in ${show((project.entry ? project : user).path)}.`, user, after, [`- ${words(hidden).join(" ")}`]) });
      }
      if (!active) { if (!problem) { configured.push(id); add(`agent-${id}`, "PASS", `${title} configured`, { state: "configured", detail: `Privately, for this project, in ${show(user.path)}.` }); } if (hidden.env?.BLUEKIT_PORT) ports.push(Number(hidden.env.BLUEKIT_PORT)); continue; }
    }
    if (!active) continue;
    configured.push(id);
    const entry = active.entry!, at = show(active.path), port = Number(entry.env?.BLUEKIT_PORT);
    if (port) ports.push(port);
    const problem = judge(entry, context, folder, active.personal), needsType = !entry.type && id !== "claude" && active.place.format === "json";
    if (problem || needsType) {
      const issue = `BlueKit in ${at} ${problem?.title ?? "has no type, which this agent asks for"}`, edit = canWrite(active) ? editConfig(active.text, active.place, run, name) : null;
      const repair = `update-entry:${at}`, can = (problem?.repairable ?? true) && edit?.status === "updated";
      if (can && !repairs.some((r) => r.id === repair)) offer(repair, issue, "Updates BlueKit's own entry. Everything else in the file stays.", active, (edit as { text: string }).text, problem ? [`- ${words(entry).join(" ")}`, `+ ${[run.command, ...run.args].join(" ")}`] : [`+ type = ${JSON.stringify(active.place.extra.type)}`]);
      add(`agent-${id}`, problem?.status ?? "WARNING", `${title}: ${issue}`, { state: "configured", detail: problem?.detail, fix: problem?.fix ?? `Run: ${me} init --client ${id}${active.personal ? " --scope user" : ""}`, repair: can ? repair : undefined });
    } else if (isOff(entry)) add(`agent-${id}`, "WARNING", `BlueKit is turned off for ${title}`, { state: "configured", detail: `In ${at}.`, fix: `Turn it on in ${title}'s own settings, or change it in ${at}.` });
    else add(`agent-${id}`, "PASS", `${title} configured`, { state: "configured", detail: `In ${at}, for ${active.personal ? "all your projects" : "this project"}. It runs: ${words(entry).join(" ")}` });

    if (id === "claude" && !active.personal) {
      const refused = [join(folder, ".claude/settings.json"), join(folder, ".claude/settings.local.json")].map((p) => { try { return JSON.parse(read(p) ?? "{}"); } catch { return {}; } });
      if ([...refused, user.data?.projects?.[folder]].some((s) => Array.isArray(s?.disabledMcpjsonServers) && s.disabledMcpjsonServers.includes("bluekit"))) add("claude-approval", "WARNING", "Claude Code was told not to use BlueKit in this project", { fix: "To be asked again, run: claude mcp reset-project-choices. Then start claude here and approve bluekit." });
    }
    if (id === "codex" && !active.personal) {
      const trusted = isObject(user.data?.projects) ? user.data.projects : {};
      let known = false; for (let up = folder; !known; up = dirname(up)) { known = trusted[up]?.trust_level === "trusted"; if (dirname(up) === up) break; }
      if (!known) add("codex-trust", "WARNING", "Codex may not trust this project yet", { detail: "It skips a project's own settings until you trust the project.", fix: "Start codex in this project and trust it when it asks." });
    }
  }

  // An agent that isn't used here isn't a problem, unless none is.
  const rest = used.filter((a) => !a.active && !a.hidden), wrong = checks.some((c) => c.status === "FAIL");
  if (!configured.length && !agents.some((a) => a.used)) add("agents", "FAIL", "No coding agent found", { detail: `BlueKit looks for ${clientIds.map((id) => client(id).title).join(", ")}.`, fix: `Install one, then run: ${me} init. For another agent, run: ${me} init --client other` });
  else if (!configured.length && !wrong) {
    const likely = rest.some((a) => a.signs) ? rest.filter((a) => a.signs) : rest, offered: string[] = [];
    for (const { id, about, project } of likely) {
      const twin = repairs.find((r) => r.files[0].path === project.path); if (twin) { offered.push(twin.id); continue; }
      const edit = canWrite(project) ? editConfig(project.text, project.place, run, name) : null;
      if (edit?.status === "added") offered.push(offer(`connect:${id}`, `BlueKit isn't connected to ${about.title}`, `${project.text === null ? "Creates" : "Adds BlueKit to"} ${show(project.path)}, for this project only.${project.text === null ? "" : " Everything else in the file stays."}`, project, edit.text, snippet(project.place, run).split("\n").map((l) => `+ ${l}`)));
    }
    add("agents", "FAIL", "No coding agent is connected to BlueKit", { detail: `Found ${rest.map((a) => a.about.title).join(", ")}, without BlueKit.`, fix: `Run: ${me} init`, repair: offered[0] });
  } else for (const { id, about } of rest) if (!checks.some((c) => c.status === "FAIL" && c.title.includes(about.title))) add(`agent-${id}`, "NOT_APPLICABLE", `${about.title} isn't set up for BlueKit`, { state: "installed", detail: "That's fine if you don't use it here.", fix: `To connect it, run: ${me} init --client ${id}` });
  return { checks, repairs, ports: [...new Set(ports)], configured };
}

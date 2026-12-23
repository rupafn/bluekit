import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, parse, relative, resolve, sep } from "node:path";
import { createInterface } from "node:readline/promises";
import { claudeUserFile, client, clientIds, type ClientId, type Place, type Scope } from "./clients.ts";
import { currentEntry, editConfig, isCurrent, snippet, startsBlueKit, type Edit, type Run } from "./config-edit.ts";

type Choice = ClientId | "other";
export type InitOptions = { name: string; cwd: string; run: Run; clients?: Choice[]; scope?: Scope; folder?: string; dryRun?: boolean; yes?: boolean };
type Plan = { ids: ClientId[]; path: string; place: Place; before: string | null; edit: Edit };

export const isInside = (path: string, folder: string) => path === folder || path.startsWith(folder.endsWith(sep) ? folder : folder + sep);
export const read = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : null);
export const real = (path: string): string => (existsSync(path) ? realpathSync(path) : join(dirname(path) === path ? path : real(dirname(path)), basename(path)));
export const isHome = (folder: string) => folder === parse(folder).root || folder === real(homedir());

/** Finds the project someone is in: the repository, or the nearest folder with a package.json. Agents look in the same place. */
export function findProject(cwd: string): { folder: string; /** The package they stood in, if the project is bigger than that. */ part?: string } | null {
  let repo: string | undefined, pack: string | undefined;
  for (let at = realpathSync(cwd); !isHome(at) && !repo; at = dirname(at)) {
    if (!pack && existsSync(join(at, "package.json"))) pack = at;
    if (existsSync(join(at, ".git"))) repo = at;
  }
  const folder = repo ?? pack;
  return folder ? { folder, part: pack && pack !== folder ? pack : undefined } : null;
}

export class Stopped extends Error {}
/** Asks in the terminal. Ctrl+C stops everything before anything is written. */
export function terminal() {
  const lines = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<never>((_, stop) => lines.once("close", () => stop(new Stopped("Stopped. Nothing was changed."))));
  closed.catch(() => {});
  const ask = (question: string) => Promise.race([lines.question(question), closed]);
  return {
    /** Shows a numbered list and gives back the chosen positions. */
    async pick(title: string, options: string[], first: number[], several: boolean) {
      console.log(`${title}\n${options.map((o, i) => `  ${i + 1}  ${o}`).join("\n")}`);
      const hint = `${several ? "Type one or more numbers, such as 1, 3." : "Type a number."}${first.length ? ` Press Enter for ${first.map((i) => i + 1).join(", ")}.` : ""} `;
      for (;;) {
        const typed = (await ask(hint)).split(/[\s,]+/).filter(Boolean).map((n) => Number(n) - 1), chosen = typed.length ? [...new Set(typed)] : first;
        if (chosen.length && chosen.every((i) => i in options) && (several || chosen.length === 1)) { console.log(); return chosen; }
        console.log(`Use ${several ? "numbers" : "one number"} from 1 to ${options.length}.`);
      }
    },
    async yes(question: string) { for (;;) { const answer = (await ask(`${question} (y/n) `)).trim().toLowerCase(); if (/^(y|yes)$/.test(answer)) return true; if (/^(n|no)$/.test(answer)) return false; } },
    close: () => lines.close(),
  };
}

/** Swaps the whole file in one step, so a crash can't leave half of it. It keeps the file's permissions. */
export function write(path: string, text: string, isPrivate: boolean) {
  mkdirSync(dirname(path), { recursive: true });
  const target = real(path), temporary = join(dirname(target), `.${basename(target)}.bluekit-${process.pid}`);
  try {
    writeFileSync(temporary, text, { flag: "wx", mode: existsSync(target) ? statSync(target).mode & 0o777 : isPrivate ? 0o600 : 0o644 });
    renameSync(temporary, target);
  } finally { rmSync(temporary, { force: true }); }
}

/** Connects a project, or all of someone's projects, to their coding agents. Nothing is written until they've seen it and agreed. */
export async function init({ name, cwd, run, clients, scope, folder: given, dryRun = false, yes = false }: InitOptions) {
  const start = given ? resolve(cwd, given) : cwd;
  if (!existsSync(start) || !statSync(start).isDirectory()) throw new Error(`There's no folder at ${start}.`);
  const project = given ? { folder: realpathSync(start), part: undefined } : findProject(start), wide = scope === "user";
  if (!wide && project && isHome(project.folder)) throw new Error("Choose your project's folder, not your home folder.");
  if (!wide && !project) throw new Error("There's no project here. Go to your project's folder, the one with package.json, and run this again. If your project has neither package.json nor Git, add --folder .");
  const folder = project?.folder ?? realpathSync(start);
  const show = (path: string, scope: Scope) => (scope === "project" ? relative(folder, path).split(sep).join("/") : isInside(path, homedir()) ? join("~", relative(homedir(), path)) : path);

  const canAsk = Boolean(process.stdin.isTTY && process.stdout.isTTY) && !yes, talk = canAsk ? terminal() : null;
  try {
    // Who: agents this project already uses, or else the ones on this computer.
    const here = project ? clientIds.filter((id) => [...client(id).signs, ...(id === "claude" ? [".mcp.json"] : [])].some((sign) => existsSync(join(folder, sign)))) : [];
    const installed = clientIds.filter((id) => client(id).installed().some((path) => existsSync(path))), found = here.length ? here : installed;
    if (project) console.log(`Project: ${folder}${project.part ? `\nThis is the whole repository. For only ${relative(folder, project.part)}, add --folder ${relative(cwd, project.part) || "."}` : ""}\n`);
    let chosen: Choice[] | undefined = clients;
    if (!chosen && talk) {
      const list = [...clientIds.map((id) => `${client(id).title.padEnd(28)}${here.includes(id) ? "used in this project" : installed.includes(id) ? "on this computer" : ""}`.trimEnd()), "Another agent               shows what to paste"];
      chosen = (await talk.pick("Which coding agents do you want to connect?", list, found.map((id) => clientIds.indexOf(id)), true)).map((i) => clientIds[i] ?? "other");
    }
    // Without someone to ask, only this project's own signs count. What's on the computer is a guess.
    chosen ??= here;
    if (!chosen.length) throw new Error(`BlueKit couldn't tell which agent you use. Name it, such as: npx ${name} init --client claude`);

    const ids = chosen.filter((id) => id !== "other"), local = run.command !== "npx";
    if (chosen.includes("other")) console.log(`For another agent, add this wherever it keeps its MCP servers:\n\n${snippet({ format: "json", key: "mcpServers", extra: { type: "stdio" } }, run)}\n`);
    if (!ids.length) return;

    // Where: this project, unless they ask for all of them.
    let where: Scope = scope ?? "project";
    if (!scope && talk) where = (await talk.pick("Where should it work?", ["This project. The settings go inside it, so your team can share them.", "All your projects. The settings go in your own files, outside this project."], [0], false))[0] ? "user" : "project";

    // What: work out every change first.
    const plans: Plan[] = [], notes: string[] = [];
    for (const id of ids) {
      const { title, project: inProject, user, older } = client(id), own = user();
      const personal = currentEntry(read(own.file), own);
      if (where === "project") {
        if (!scope && isCurrent(personal, run, name)) { notes.push(`${title}: already connected for all your projects, in ${show(own.file, "user")}. To add it to this project as well, use --scope project.`); continue; }
        if (startsBlueKit(personal, name) && !isCurrent(personal, run, name)) notes.push(`${title}: ${show(own.file, "user")} has an older or turned-off BlueKit too. This project's own entry is used instead of it. To update it, use --scope user.`);
      }
      if (id === "claude") {
        // Claude Code keeps private entries for one project in the same file, and those win over the others.
        let hidden: unknown; try { hidden = JSON.parse(read(claudeUserFile()) ?? "{}").projects?.[folder]?.mcpServers?.bluekit; } catch { /* It's reported below if it's the file to change. */ }
        if (hidden && !isCurrent(hidden, run, name)) notes.push(`${title}: you also have a private BlueKit entry for this project, and Claude Code uses that one first. Remove it with: claude mcp remove bluekit --scope local`);
      }
      const old = where === "project" && older && currentEntry(read(join(folder, older.file)), older) !== undefined ? older : null;
      const place = where === "user" ? own : old ?? inProject, path = where === "user" ? own.file : join(folder, place.file);
      const same = plans.find((plan) => plan.path === path);
      if (same) { same.ids.push(id); continue; }
      let before: string | null = null, edit: Edit;
      try {
        before = read(path);
        edit = where === "project" && !isInside(real(path), folder) ? { status: "left", why: `It's a link to ${real(path)}, which is outside this project.` } : editConfig(before, place, run, name);
      } catch (error) { edit = { status: "left", why: `BlueKit couldn't read it. ${(error as Error).message}` }; }
      plans.push({ ids: [id], path, place, before, edit });
    }

    // Show it.
    const names = (plan: Plan) => plan.ids.map((id) => client(id).title).join(", "), at = (plan: Plan) => show(plan.path, where);
    const changes = plans.filter((plan) => plan.edit.status === "added" || plan.edit.status === "updated"), left = plans.filter((plan) => plan.edit.status === "left");
    if (changes.length) console.log(`${changes.length === 1 ? "This file" : "These files"} will change${where === "user" ? ", outside this project" : ""}:\n`);
    for (const plan of changes) {
      const edit = plan.edit as Extract<Edit, { text: string }>, lines = snippet(plan.place, run).split("\n");
      console.log(`${at(plan)}  (${plan.before === null ? "new file" : edit.status === "added" ? "adds BlueKit" : "updates BlueKit"}, for ${names(plan)})`);
      if (edit.was !== undefined) console.log(`  - ${edit.was}\n  + ${[run.command, ...run.args].join(" ")}`); else console.log(lines.map((line) => `  + ${line}`).join("\n"));
      const stays = [edit.others.length ? `${edit.others.length} other ${edit.others.length === 1 ? "server" : "servers"} (${edit.others.join(", ")})` : "", edit.kept.length ? `your ${edit.kept.join(", ")} for BlueKit` : ""].filter(Boolean);
      if (stays.length) console.log(`  Stays as it is: ${stays.join(" and ")}.`);
      console.log();
    }
    for (const plan of plans) if (plan.edit.status === "same") console.log(`${names(plan)}: already connected in ${at(plan)}.${plan.edit.off ? " It's turned off there, and BlueKit left it that way." : ""}\n`);
    for (const plan of left) console.log(`${names(plan)}: ${at(plan)} won't be changed. ${(plan.edit as { why: string }).why}\nTo add BlueKit yourself, it needs this:\n\n${snippet(plan.place, run)}\n`);
    for (const note of notes) console.log(`${note}\n`);
    if (local && changes.length) console.log(`This starts the copy of BlueKit in a folder on this computer, so keep that folder where it is.${where === "project" ? " It won't work for other people, so don't commit this file." : ""}\n`);

    if (left.length) process.exitCode = 1;
    if (dryRun) return console.log("Nothing was changed. This was a dry run.");
    // Agree.
    if (changes.length && !yes) {
      if (!talk) { process.exitCode = 1; return console.log("Nothing was changed. To write this, run it again with --yes."); }
      if (!(await talk.yes(changes.length === 1 ? "Write this change?" : "Write these changes?"))) return console.log("Nothing was changed.");
      console.log();
    }
    // Write.
    const done: Plan[] = [];
    for (const plan of changes) {
      try {
        if (read(plan.path) !== plan.before) throw new Error("It changed while you were deciding. Run this again.");
        write(plan.path, (plan.edit as { text: string }).text, where === "user"); done.push(plan);
        console.log(`${plan.before === null ? "Created" : "Updated"} ${at(plan)}`);
      } catch (error) { process.exitCode = 1; console.log(`${at(plan)} wasn't changed. ${(error as Error).message}`); }
    }
    const ready = [...done, ...plans.filter((plan) => plan.edit.status === "same")];
    if (!ready.length && !notes.length) return;
    if (ready.length) console.log(`\nWhat to do next\n${ready.flatMap((plan) => plan.ids).map((id) => `  ${client(id).title}: ${client(id).next[where]}`).join("\n")}`);
    console.log(`\nThen test it. Ask your agent:\n  Use BlueKit to list available button components.\n\nTo add the visual editor to your app, ask:\n  Set up BlueKit in this project.\n${local ? "" : "\nThe first start downloads BlueKit, so give it a minute."}`);
  } finally { talk?.close(); }
}

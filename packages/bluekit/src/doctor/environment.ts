import { existsSync, readFileSync } from "node:fs";
import { release } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { read } from "../init.ts";
import type { App, Check, Context, Findings } from "./types.ts";

export function nodeIsNewEnough(have: string, need: string) {
  const [major, minor] = have.split(".").map(Number), [needMajor, needMinor = 0] = need.match(/\d+/g)!.map(Number);
  return major > needMajor || (major === needMajor && minor >= needMinor);
}
/** Looks for a program the way a terminal does, without running it. */
export function onPath(program: string) {
  const endings = process.platform === "win32" ? (process.env.PATHEXT ?? ".EXE;.CMD;.BAT").split(";") : [""];
  return (process.env.PATH ?? "").split(delimiter).filter(Boolean).some((folder) => endings.some((end) => existsSync(join(folder, program + end.toLowerCase())) || existsSync(join(folder, program + end))));
}
/** Reads an installed package's version, looking in each folder above as Node.js does. */
export function installedVersion(from: string, name: string): string | null {
  for (let at = from; ; at = dirname(at)) {
    const text = read(join(at, "node_modules", ...name.split("/"), "package.json"));
    if (text) try { return String(JSON.parse(text).version); } catch { return null; }
    if (dirname(at) === at) return null;
  }
}
const LOCKS = [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["package-lock.json", "npm"], ["npm-shrinkwrap.json", "npm"]] as const;
/** Goes by the lock files, and by what package.json asks for. */
export function findManager(app: string, folder: string, packageJson: any): { manager: App["manager"] | null; found: string[] } {
  const asked = /^(npm|pnpm|yarn|bun)@/.exec(packageJson?.packageManager ?? "")?.[1] as App["manager"] | undefined;
  for (let at = app; ; at = dirname(at)) {
    const found = LOCKS.filter(([file]) => existsSync(join(at, file)));
    if (found.length) return { manager: asked ?? found[0][1], found: [...new Set(found.map(([file]) => file))] };
    if (at === folder || dirname(at) === at) return { manager: asked ?? null, found: [] };
  }
}
export const installCommand = (manager: App["manager"]) => `${manager} install`;

export function checkEnvironment({ name, version, node, program, me }: Context, app: App | null): Findings {
  const checks: Check[] = [], add = (id: string, status: Check["status"], title: string, more: Partial<Check> = {}) => checks.push({ id, group: "environment", status, title, ...more });
  const need = node.match(/[\d.]+/)![0], have = process.versions.node;
  if (nodeIsNewEnough(have, node)) add("node", "PASS", "Node.js version compatible", { detail: `Node.js ${have}. BlueKit needs ${need} or newer.` });
  else add("node", "FAIL", `Node.js ${have} is too old`, { detail: `BlueKit needs ${need} or newer.`, fix: "Get a newer one at https://nodejs.org, then open a new terminal." });

  const known: Partial<Record<NodeJS.Platform, string>> = { darwin: "macOS", linux: "Linux", win32: "Windows" }, system = known[process.platform], wsl = process.platform === "linux" && /microsoft/i.test(release());
  if (system) add("system", "PASS", `${wsl ? "Linux on Windows (WSL)" : system} is supported`, wsl ? { detail: "Run your coding agent in WSL as well, or it won't find this Node.js." } : {});
  else add("system", "WARNING", `BlueKit hasn't been tried on ${process.platform}`, { fix: "It may work. If it doesn't, use macOS, Linux or Windows." });

  const asked = app && (app.packageJson?.dependencies?.[name] ?? app.packageJson?.devDependencies?.[name]), here = app && installedVersion(app.app, name), manager = app?.manager ?? "npm";
  if (asked && !here) add("bluekit", "WARNING", "BlueKit is in package.json, but it isn't installed", { detail: `This copy is ${version}.`, fix: `Run: ${installCommand(manager)}` });
  else if (here && here !== version) add("bluekit", "WARNING", `This project has BlueKit ${here}, and this copy is ${version}`, { state: "installed", detail: "Agents that start in this project use the project's copy.", fix: `To use one version, run: ${manager} ${manager === "npm" ? "install" : "add"} ${manager === "bun" ? "-d" : "-D"} ${name}@${version}` });
  else add("bluekit", "PASS", `BlueKit ${version} installed`, { state: "installed", detail: here ? "It's in this project." : me.startsWith("npx") ? "npx runs it from its own cache. It isn't saved in this project, and it doesn't need to be." : `It runs from ${program}.` });

  if (onPath("npx")) add("npx", "PASS", "npx found", { detail: "Agents use it to start BlueKit." });
  else add("npx", "WARNING", "npx isn't on this terminal's path", { detail: "Agents use it to start BlueKit.", fix: "npx comes with Node.js. Install Node.js again from https://nodejs.org, then open a new terminal." });

  if (!app) return { checks, repairs: [] };
  const { found } = findManager(app.app, app.folder, app.packageJson);
  if (found.length > 1 && !app.packageJson?.packageManager) add("package-manager", "WARNING", "More than one lock file", { detail: `Found ${found.join(" and ")}.`, fix: "Keep the one your team uses, so everyone gets the same versions." });
  else if (found.length || app.packageJson?.packageManager) add("package-manager", "PASS", `${app.manager} detected`, { detail: found.length ? `From ${found[0]}.` : "From package.json." });
  else add("package-manager", "UNVERIFIED", "Package manager not known", { detail: "There's no lock file.", fix: `Run ${installCommand("npm")}, or your own package manager's version of it.` });
  return { checks, repairs: [] };
}

/** React has to be installed for the app to run. BlueKit itself brings everything it needs. */
export function checkPackages(app: App): Check {
  const asked = ["react", "react-dom"].filter((p) => app.packageJson?.dependencies?.[p] ?? app.packageJson?.devDependencies?.[p] ?? app.packageJson?.peerDependencies?.[p]), missing = asked.filter((p) => !installedVersion(app.app, p));
  const about = { id: "packages", group: "environment" as const };
  if (!missing.length) return { ...about, status: "PASS", title: "Required packages installed", detail: `${asked.map((p) => `${p} ${installedVersion(app.app, p)}`).join(" and ")}. BlueKit needs no others.` };
  if ([app.app, app.folder].some((f) => existsSync(join(f, ".pnp.cjs")))) return { ...about, status: "UNVERIFIED", title: "Packages can't be checked", detail: "Yarn Plug'n'Play keeps them in its own place.", fix: "If your app starts, they're fine." };
  return { ...about, status: "WARNING", title: `${missing.join(" and ")} ${missing.length > 1 ? "aren't" : "isn't"} installed`, fix: `Run: ${installCommand(app.manager)}` };
}
/** The Node.js version a package asks for. */
export const readPackage = (folder: string): any => { const text = existsSync(join(folder, "package.json")) ? readFileSync(join(folder, "package.json"), "utf8") : null; try { return text === null ? null : JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return undefined; } };

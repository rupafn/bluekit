import { existsSync, lstatSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { findProject, isHome } from "../init.ts";
import { isStory, isTest, readProject } from "../intelligence/architecture/project.ts";
import { readWorkspace, workspaceOptions } from "../workspace.ts";
import { findManager, installedVersion, readPackage } from "./environment.ts";
import type { App, Check, Context } from "./types.ts";

const usesReact = (json: any) => Boolean(json?.dependencies?.react ?? json?.devDependencies?.react ?? json?.peerDependencies?.react);
/** A React Native app. One that a web framework builds is a web app, even if it shares code with a phone app. */
const isPhone = (json: any) => { const deps = { ...json?.devDependencies, ...json?.dependencies }; return Boolean(deps.expo || (deps["react-native"] && !deps.vite)) && !["next", "astro", "gatsby", "react-scripts", "@react-router/dev", "@remix-run/dev"].some((name) => deps[name]); };
const slashes = (path: string) => path.split(sep).join("/");

/** Finds the app and reads it. It never runs anything from the project, and it skips secrets the way the MCP server does. */
export function readApp({ cwd, given }: Context): { app: App | null; checks: Check[] } {
  const checks: Check[] = [], add = (id: string, status: Check["status"], title: string, more: Partial<Check> = {}) => checks.push({ id, group: "project", status, title, ...more });
  const start = given ? resolve(cwd, given) : cwd;
  if (!existsSync(start) || !statSync(start).isDirectory()) throw new Error(`There's no folder at ${start}.`);
  const found = given ? (isHome(realpathSync(start)) ? null : { folder: realpathSync(start), part: undefined }) : findProject(start);
  if (!found) { add("root", "FAIL", "There's no project here", { fix: "Go to your project's folder, the one with package.json, and run this again." }); return { app: null, checks }; }
  const { folder } = found;

  const whole = readWorkspace(workspaceOptions({ ...process.env, BLUEKIT_ROOTS: undefined }, folder));
  // Which app: the one they're in, or the folder itself, or the only one inside it.
  let path = found.part ?? folder, others: string[] = [];
  const apps = whole.files.filter((f) => f.path.endsWith("/package.json")).map((f) => f.path.slice(0, -"/package.json".length)).filter((p) => usesReact(readPackage(join(folder, p))));
  const web = apps.filter((p) => !isPhone(readPackage(join(folder, p))));
  if (!usesReact(readPackage(path)) && apps.length && !found.part) { const list = web.length ? web : apps; path = join(folder, list[0]); others = list.slice(1); }
  const part = slashes(relative(folder, path)), packageJson = readPackage(path);
  if (packageJson === undefined) add("root", "FAIL", "package.json isn't valid JSON", { detail: join(path, "package.json"), fix: "Fix it, then run this again. Your package manager can't read it either." });
  else add("root", "PASS", "Project found", { detail: path });
  if (others.length) add("apps", "WARNING", `There are ${others.length + 1} React apps here`, { detail: `This looks at ${part}. The others: ${others.join(", ")}.`, fix: "To check another, add --folder and its path." });
  if (whole.partial) add("size", "UNVERIFIED", "Only part of the project was read", { detail: whole.notes?.[0], fix: "Add --folder and the path of your app." });

  const files = whole.files.filter((f) => !part || f.path.startsWith(`${part}/`)).map((f) => ({ ...f, path: part ? f.path.slice(part.length + 1) : f.path })).filter((f) => !isTest(f.path) && !isStory(f.path));
  // Web pages aren't code, so the reader above only lists them.
  const readPages = (list: typeof files, from: string, depth: number) => { for (const f of list) if (/\.html?$/.test(f.path) && f.path.split("/").length <= depth) { const full = join(from, f.path); if (lstatSync(full).size < 300_000) f.content = readFileSync(full, "utf8"); } };
  readPages(files, path, 3);

  const deps = { ...packageJson?.peerDependencies, ...packageJson?.devDependencies, ...packageJson?.dependencies };
  // Only the names and package.json, so nothing has to be parsed.
  const { framework: kind, typescript } = readProject({ files: files.map((f) => (/(^|\/)(package|tsconfig|jsconfig)\.json$/.test(f.path) ? f : { path: f.path })) });
  const router = Boolean(deps["@react-router/dev"]), hasRouter = Boolean(deps["react-router"] || deps["react-router-dom"]), phone = isPhone(packageJson);
  const pages = phone ? whole.files.filter((f) => /\.html?$/.test(f.path) && !isTest(f.path) && !isStory(f.path) && !web.some((p) => f.path.startsWith(`${p}/`))).map((f) => ({ ...f })) : [];
  readPages(pages, folder, 6);
  const [framework, frameworkName, from]: [App["framework"], string, string | null] = phone ? ["none", deps.expo ? "Expo" : "React Native", deps.expo ? "expo" : "react-native"] : router ? ["react-router", "React Router", "react-router"]
    : deps.next ? [kind === "next-pages" || kind === "next-both" ? kind : "next-app", kind === "next-pages" ? "Next.js, Pages Router" : kind === "next-both" ? "Next.js, both routers" : "Next.js, App Router", "next"]
    : deps.astro ? ["other", "Astro", "astro"] : deps["react-scripts"] ? ["other", "Create React App", "react-scripts"] : deps.gatsby ? ["other", "Gatsby", "gatsby"] : deps["@remix-run/dev"] ? ["other", "Remix", "@remix-run/dev"]
    : kind === "vite" ? ["vite", hasRouter ? "Vite with React Router" : "Vite", "vite"] : ["none", "", null];

  if (!packageJson) add("react", "UNVERIFIED", "Can't tell if this is a React project", { detail: "There's no package.json that can be read.", fix: "The visual editor also works on plain HTML pages. The components need React." });
  else if (!deps.react) add("react", "FAIL", "This isn't a React project", { detail: "react isn't in package.json.", fix: "Go to your React app's folder and run this again, or add --folder and its path." });
  else {
    const version = installedVersion(path, "react") ?? /\d+/.exec(String(deps.react))?.[0] ?? null, major = version && Number(version.split(".")[0]);
    if (major && major < 18) add("react", "WARNING", `React ${version} is older than BlueKit's components need`, { detail: "They need React 18 or newer. The visual editor and design advice still work.", fix: "Update React when you can." });
    else add("react", "PASS", "React project detected", { detail: version ? `React ${version}.` : undefined });
  }
  if (phone) {
    const beside = web.filter((p) => p !== part);
    add("web", "NOT_APPLICABLE", "BlueKit's components aren't for this phone app", { show: true, detail: "They use HTML and CSS, so they work on web pages and not in phone screens.", fix: beside.length ? `This project also has a web app. To check it, add --folder ${slashes(relative(cwd, join(folder, beside[0]))) || "."}` : undefined });
  }
  if (deps.react) {
    const version = from && installedVersion(path, from);
    if (framework === "none" && !phone) add("framework", "UNVERIFIED", "Framework not recognised", { detail: "BlueKit works with any React app that runs in a browser. It's tried with Next.js, Vite and React Router.", fix: "Nothing to do if your app runs in a browser." });
    else add("framework", "PASS", `${frameworkName} detected`, { detail: version ? `Version ${version}.` : undefined });
    add("language", "PASS", `${typescript ? "TypeScript" : "JavaScript"} detected`, { detail: `Agents get ${typescript ? ".tsx" : ".jsx"} files.` });
  }
  return { app: { folder, app: path, part, packageJson, framework, frameworkName, files, manager: findManager(path, folder, packageJson).manager ?? "npm", phone, pages }, checks };
}

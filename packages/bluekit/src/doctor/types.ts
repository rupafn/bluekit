import type { ClientId } from "../clients.ts";
import type { Run } from "../config-edit.ts";

export type Status = "PASS" | "WARNING" | "FAIL" | "NOT_APPLICABLE" | "UNVERIFIED";
export type Group = "environment" | "project" | "mcp" | "editor";
/** How far something has got. These are different things, so a report never says "connected" for something that's only set up. */
export type State = "installed" | "configured" | "running" | "connected" | "unverified";
export type Check = {
  id: string;
  group: Group;
  status: Status;
  title: string;
  /** What was found. Shown for problems, and for everything with --verbose. */
  detail?: string;
  /** What to do about it. Every problem has one. */
  fix?: string;
  state?: State;
  /** The id of a repair that --fix offers. */
  repair?: string;
  /** Say it even though it doesn't apply here, because people would wonder. */
  show?: boolean;
};
/** A change that --fix can make. Nothing happens until apply runs, and that needs a yes. */
export type Repair = {
  id: string;
  issue: string;
  change: string;
  /** Every file it writes. */
  files: { path: string; before: string | null; after: string; /** One of the person's own files, outside the project. */ personal: boolean }[];
  /** Lines to show, starting with + or -. */
  preview: string[];
};
export type Findings = { checks: Check[]; repairs: Repair[] };

export type App = {
  /** Where agents look: the repository, or the app itself. */
  folder: string;
  /** The folder with the app's own package.json. */
  app: string;
  /** app, from folder, with forward slashes. Empty if they're the same. */
  part: string;
  packageJson: any;
  framework: "next-app" | "next-pages" | "next-both" | "react-router" | "vite" | "other" | "none";
  frameworkName: string;
  /** Every file by name, from app. Contents only for code. */
  files: { path: string; content?: string }[];
  manager: "npm" | "pnpm" | "yarn" | "bun";
  /** A React Native app. BlueKit is for the web, so only the web pages beside it count. */
  phone: boolean;
  /** For a phone app: web pages in the same project, by name from folder, that aren't part of another React app. */
  pages: { path: string; content?: string }[];
};
export type Context = {
  /** The package's name and version, and the Node.js it needs. */
  name: string; version: string; node: string;
  cwd: string;
  given?: string;
  /** What agents should run to start this copy. */
  run: Run;
  /** This program's own file. */
  program: string;
  /** What people type to run this copy, such as npx bluekitmcp. */
  me: string;
  port: number;
  panel: string;
};
export type AgentEntry = { id: ClientId; port: number | null };

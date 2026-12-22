// Runs the website, and rebuilds the library whenever a component or skill changes.
import { spawn, spawnSync } from "node:child_process";
import { watch } from "node:fs";

const build = ["--experimental-strip-types", "--no-warnings", "scripts/build.ts"];
if (spawnSync(process.execPath, build, { stdio: "inherit" }).status) process.exit(1);

const site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)], { stdio: "inherit" });
site.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => site.kill(signal));

let timer: ReturnType<typeof setTimeout>;
let building = false;
function rebuild() {
  if (building) { timer = setTimeout(rebuild, 200); return; }
  building = true;
  spawn(process.execPath, build, { stdio: "inherit" }).on("exit", () => { building = false; });
}
for (const folder of ["registry", "skills"])
  watch(folder, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 200);
  });

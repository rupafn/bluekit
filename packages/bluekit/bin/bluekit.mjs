#!/usr/bin/env node
// Checks Node.js, then starts the program. It's kept this small so that an old Node.js can still read it and say what's wrong.
import { readFileSync } from "node:fs";

const { engines, version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const [major, minor] = process.versions.node.split(".").map(Number), [needMajor, needMinor] = engines.node.match(/\d+/g).map(Number);
if (major < needMajor || (major === needMajor && minor < needMinor)) {
  if (process.argv[2] === "doctor") {
    // The doctor itself can't run on this Node.js, so its first check is made here.
    const title = `Node.js ${process.versions.node} is too old`, fix = "Get a newer one at https://nodejs.org, then open a new terminal.", detail = `BlueKit needs ${needMajor}.${needMinor} or newer.`;
    const check = { id: "node", group: "environment", status: "FAIL", title, detail, fix };
    console.log(process.argv.includes("--json")
      ? JSON.stringify({ tool: "bluekit-doctor", schema: 1, version, ok: false, exitCode: 1, summary: { passed: 0, warnings: 0, errors: 1, unverified: 0, notApplicable: 0 }, project: null, checks: [check], repairs: [], nextStep: fix }, null, 2)
      : `BlueKit Doctor\n\nEnvironment\nFAIL           ${title}\n               ${detail} Nothing else can be checked until then.\n\nSummary\n0 passed\n0 warnings\n1 error\n\nSuggested next step\n${fix}`);
    process.exit(1);
  }
  console.error(`BlueKit needs Node.js ${needMajor}.${needMinor} or newer. This is ${process.versions.node}. Get a newer one at https://nodejs.org.`);
  process.exit(1);
}
try {
  await import("../dist/cli.mjs");
} catch (error) {
  if (error?.code !== "ERR_MODULE_NOT_FOUND" || !String(error.message).includes("cli.mjs")) throw error;
  console.error("BlueKit isn't compiled yet. Run npm install in the BlueKit folder.");
  process.exit(process.argv[2] === "doctor" ? 2 : 1);
}

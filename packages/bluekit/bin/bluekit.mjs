#!/usr/bin/env node
// Checks Node.js, then starts the program. It's kept this small so that an old Node.js can still read it and say what's wrong.
import { readFileSync } from "node:fs";

const { engines } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const [major, minor] = process.versions.node.split(".").map(Number), [needMajor, needMinor] = engines.node.match(/\d+/g).map(Number);
if (major < needMajor || (major === needMajor && minor < needMinor)) {
  console.error(`BlueKit needs Node.js ${needMajor}.${needMinor} or newer. This is ${process.versions.node}. Get a newer one at https://nodejs.org.`);
  process.exit(1);
}
try {
  await import("../dist/cli.mjs");
} catch (error) {
  if (error?.code !== "ERR_MODULE_NOT_FOUND" || !String(error.message).includes("cli.mjs")) throw error;
  console.error("BlueKit isn't compiled yet. Run npm install in the BlueKit folder.");
  process.exit(1);
}

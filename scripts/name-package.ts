// Changes the name of the npm package everywhere it's written: npm run name-package -- bluekit
import { readFileSync, writeFileSync } from "node:fs";

const next = process.argv[2], file = "packages/bluekit/package.json";
if (!next || !/^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(next)) { console.error("Give a package name, such as bluekit or @your-name/bluekit."); process.exit(1); }
const about = JSON.parse(readFileSync(file, "utf8")), before: string = about.name;
if (before === next) { console.log(`It's already called ${next}.`); process.exit(0); }
writeFileSync(file, readFileSync(file, "utf8").replace(`"name": "${before}"`, `"name": "${next}"`));
// Only as a command, so that the word on its own is never replaced.
const command = new RegExp(`(npx (?:-y )?)${before.replace(/[/.]/g, "\\$&")}(?![\\w/.-])|("-y", ")${before.replace(/[/.]/g, "\\$&")}(")|(npmjs\\.com/package/)${before.replace(/[/.]/g, "\\$&")}(?![\\w/-])`, "g");
for (const path of ["README.md", "CONTRIBUTING.md", "SECURITY.md", "CHANGELOG.md", "docs/agents.md", "docs/publishing.md", "packages/bluekit/README.md"]) writeFileSync(path, readFileSync(path, "utf8").replace(command, (_, a, b, c, d) => (a ? `${a}${next}` : b ? `${b}${next}${c}` : `${d}${next}`)));
console.log(`${before} is now ${next}. Run npm install to update package-lock.json, then npm test.`);

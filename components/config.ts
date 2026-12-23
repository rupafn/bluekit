import about from "../packages/bluekit/package.json";

/** The npm package. Its name comes from packages/bluekit/package.json. */
export const PACKAGE = about.name;
/** Whether the package is on npm. If false, the website explains how to run it from a download. */
export const ON_NPM: boolean = true;
/** How people start the MCP server. */
export const RUN_MCP = ON_NPM ? `npx -y ${PACKAGE}` : "node /path/to/bluekit/packages/bluekit/bin/bluekit.mjs";
export const PANEL_URL = "http://localhost:4747/bluekit.js";
/** Where people download BlueKit. Change it if you rename the repository. */
export const REPO = "https://github.com/rupafn/bluekit";
/** Where the website lives. Change it if you use another domain. */
export const HOME = "https://bluekit.dev";

/** Google Analytics for the live website. It isn't secret. Leave it empty to turn counting off, and the question with it. */
export const ANALYTICS: string = "G-91M7QYWDF8";

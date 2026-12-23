import type { NextConfig } from "next";

const HOUR = 3600, DAY = 24 * HOUR;
const cache = (value: string) => [{ key: "Cache-Control", value }];

/** How long browsers (max-age) and Firebase's CDN (s-maxage) may keep each kind of file.
 *  Files under /_next/static have their contents in their name, so Next.js already keeps those for a year. */
const config: NextConfig = {
  // The floral newsletter became one of the Bloom blocks. Its old addresses still work.
  redirects: async () => ["/blocks/:id", "/r/:id.json", "/code/:id.json"].map((from) => ({ source: from.replace(":id", "floral-newsletter"), destination: from.replace(":id", "bloom-newsletter"), permanent: true })),
  headers: async () => [
    // Pages. Browsers ask each time and usually hear "nothing new". The CDN keeps them for an hour, because Firebase doesn't promise to clear it when you deploy.
    { source: "/:path((?!_next/|r/|code/|stars|early|motion/stills|examples/).*)", headers: cache(`public, max-age=0, s-maxage=${HOUR}, stale-while-revalidate=600`) },
    // Pictures. Their names don't change when they do, so a day and not a year.
    { source: "/:folder(motion|examples)/:file*.webp", headers: cache(`public, max-age=${DAY}, s-maxage=${DAY}, stale-while-revalidate=${7 * DAY}`) },
    { source: "/:file(logo[a-z-]*\\.(?:webp|png))", headers: cache(`public, max-age=${DAY}, s-maxage=${DAY}, stale-while-revalidate=${7 * DAY}`) },
    // The code shown on the site.
    { source: "/code/:name", headers: cache(`public, max-age=${HOUR}, s-maxage=${HOUR}, stale-while-revalidate=600`) },
  ],
};
export default config;

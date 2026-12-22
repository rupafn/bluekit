import { connection } from "next/server";
import { REPO } from "@/components/config";

/** The number of GitHub stars, asked for at most once an hour so GitHub doesn't turn us away. */
export async function GET() {
  await connection();
  let stars: number | null = null;
  try {
    // Without a number it still answers from the cache for five minutes, so a private or missing repository doesn't wake the server on every page.
    const reply = await fetch(REPO.replace("https://github.com/", "https://api.github.com/repos/"), { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000), headers: { "user-agent": "bluekit-site" } });
    if (reply.ok) stars = (await reply.json()).stargazers_count ?? null;
  } catch { /* The button works without a number. */ }
  return Response.json({ stars }, { headers: { "cache-control": stars === null ? "public, max-age=300, s-maxage=300" : "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" } });
}

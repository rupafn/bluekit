// Takes the still pictures the Motion gallery shows before an animation runs, and saves them in public/motion/stills.
// Run it after you add an animation or change how one looks. It isn't part of the build, so it needs two tools the site doesn't:
//   npm install --no-save playwright sharp && npx playwright install chromium
//   npm run build && npm start            (in another terminal)
//   node scripts/stills.mjs [id …]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";

const SITE = process.env.SITE ?? "http://localhost:3000", OUT = process.env.OUT ?? "public/motion/stills", only = process.argv.slice(2);
/** Milliseconds until each looks its best. The rest are ready after two and a half seconds. */
const WAIT = { "typewriter-text": 2300, "liquid-reveal": 5600, "scroll-reveal": 1500, "parallax-image": 1700, "scroll-text-highlight": 3000, "scroll-scale": 1900, "sticky-stack": 4200, "particle-logo": 4500, "particle-field": 1200 };
/** CSS keeps to the real clock, so these also get real seconds. */
const REAL = 3600, QUICK = new Set(["typewriter-text", "scroll-reveal", "parallax-image", "scroll-text-highlight", "scroll-scale", "sticky-stack"]);
/** Where the pointer rests, from the top left, for the ones that only show themselves then. */
const POINT = { "cursor-spotlight": [0.62, 0.42], "interactive-grid": [0.62, 0.5], "water-ripple": [0.7, 0.35], "image-displacement": [0.55, 0.5], "tilt-image": [0.62, 0.35], "tilt-card": [0.62, 0.35], "cursor-eyes": [0.85, 0.3] };
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 });
// Every frame counts as a sixtieth of a second, so a slow computer doesn't lower the quality.
await page.addInitScript(() => {
  const real = requestAnimationFrame.bind(window); let now = 0, last = 0;
  performance.now = () => now;
  window.requestAnimationFrame = (run) => real((t) => { if (t !== last) { last = t; now += 1000 / 60; window.__time = now; } run(now); });
});
const ids = (await (await page.goto(`${SITE}/motion`), page.locator(".mo-grid .mo-card a").evaluateAll((links) => links.map((a) => a.getAttribute("href").split("/").pop())))).filter((id) => !only.length || only.includes(id));
for (const id of ids) {
  await page.goto(`${SITE}/motion`);
  const card = page.locator(".mo-grid .mo-card", { has: page.locator(`a[href="/motion/${id}"]`) }), stage = card.locator(".mo-stage");
  await stage.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
  await card.getByRole("button", { name: /^Replay/ }).click();
  await page.mouse.move(2, 2);
  await page.waitForFunction(() => window.__time);
  const from = await page.evaluate(() => window.__time);
  if (POINT[id]) { await page.waitForTimeout(700); const box = await stage.boundingBox(), [x, y] = POINT[id]; for (let i = 0; i < 12; i++) await page.mouse.move(box.x + box.width * (x - 0.2 + i / 55), box.y + box.height * y); }
  await page.waitForFunction(([start, ms]) => window.__time - start > ms, [from, WAIT[id] ?? 2500], { timeout: 180000 }).catch(() => {});
  if (!QUICK.has(id)) await page.waitForTimeout(REAL);
  if (id === "image-trail") { const box = await stage.boundingBox(); for (let i = 0; i < 16; i++) { await page.mouse.move(box.x + box.width * (0.14 + i * 0.047), box.y + box.height * (0.8 - Math.sin(i / 5) * 0.1)); await page.waitForTimeout(16); } }
  await page.addStyleTag({ content: ".mo-stage { border-radius: 0 !important; } .mo-play { display: none !important; }" });
  const png = await stage.screenshot({ animations: "allow" });
  const { size } = await sharp(png).resize(700, 496, { fit: "cover" }).webp({ quality: id === "noise-background" ? 55 : 78, effort: 6, smartSubsample: true }).toFile(`${OUT}/${id}.webp`);
  console.log(id, size);
}
await browser.close();

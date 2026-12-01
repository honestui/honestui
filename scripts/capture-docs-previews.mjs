// Pictures of each docs page's first demo, for the galleries that link to it.
// Start the site, then: node scripts/capture-docs-previews.mjs [origin] [path-prefix]
import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright";
import sharp from "sharp";

const origin = process.argv[2] ?? "http://localhost:3000";
const prefix = process.argv[3] ?? "";
const out = path.join(process.cwd(), "public/docs-previews");
const SECTIONS = /^(components|product|ai|animated|shaders|charts)\//;
const WIDTH = 480;
const HEIGHT = 300;

const files = (await readdir("content/docs", { recursive: true }))
  .filter((file) => file.endsWith(".mdx"))
  .map((file) => file.replaceAll("\\", "/").replace(/\.mdx$/, ""))
  .filter((slug) => SECTIONS.test(slug) && !/(^|\/)(index|installation|figma)$/.test(slug))
  // A chart's own page is the one its galleries link to.
  .filter((slug) => !slug.startsWith("charts/") || slug.endsWith("/static") || slug.split("/").length === 3)
  .filter((slug) => !/\/blocks$/.test(slug) && slug.startsWith(prefix));

await mkdir(out, { recursive: true });
const browser = await chromium.launch();

async function capture(page, slug, theme) {
  await page.goto(`${origin}/docs/${slug}`, { waitUntil: "load", timeout: 120_000 });
  await page.addStyleTag({
    content: `
      nextjs-portal, [class*="notchLayer"], [class*="bottomBlur"], [class*="demoBar"] { display: none !important }
      [class*="demoStage"] { border-radius: 0 !important; box-shadow: none !important }
      ${slug.startsWith("shaders/") ? "" : '[class*="demoStage"] [data-align] { min-height: 480px !important }'}
    `,
  });
  const stage = page.locator('[class*="demoStage"]').first();
  if (!(await stage.count())) return false;
  await stage.scrollIntoViewIfNeeded();
  await page.waitForTimeout(3500);
  const clip = await stage.evaluate((element) => {
    const box = element.getBoundingClientRect();
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const node of element.querySelectorAll('[data-slot="preview"] *')) {
      const rect = node.getBoundingClientRect();
      const media = /^(canvas|svg|img|video)$/i.test(node.tagName);
      if (rect.width < 2 || rect.height < 2 || (!media && rect.width > box.width - 30)) continue;
      if (getComputedStyle(node).visibility === "hidden") continue;
      left = Math.min(left, Math.max(rect.left, box.left));
      top = Math.min(top, Math.max(rect.top, box.top));
      right = Math.max(right, Math.min(rect.right, box.right));
      bottom = Math.max(bottom, Math.min(rect.bottom, box.bottom));
    }
    if (left === Infinity) [left, top, right, bottom] = [box.left, box.top, box.right, box.bottom];
    const width = Math.min(box.width, box.height * 1.6, Math.max(400, right - left + 72, Math.min((bottom - top + 48) * 1.6, 560)));
    const height = Math.min(box.height, width / 1.6);
    const fits = bottom - top + 32 <= height;
    const x = (left + right) / 2 - width / 2;
    const y = fits ? (top + bottom) / 2 - height / 2 : top - 24;
    return {
      x: scrollX + Math.max(box.left, Math.min(x, box.right - width)),
      y: scrollY + Math.max(box.top, Math.min(y, box.bottom - height)),
      width,
      height,
    };
  });
  const shot = await page.screenshot({ clip, fullPage: true });
  const name = slug.replace(/\/static$/, "").replaceAll("/", "-");
  await sharp(shot)
    .resize(WIDTH * 1.5, HEIGHT * 1.5, { fit: "cover", position: "top" })
    .webp({ quality: 74 })
    .toFile(path.join(out, `${name}${theme === "dark" ? "-dark" : ""}.webp`));
  return true;
}

const queue = files.flatMap((slug) => [{ slug, theme: "light" }, { slug, theme: "dark" }]);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    const pages = {};
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: theme, deviceScaleFactor: 2 });
      pages[theme] = await context.newPage();
    }
    for (let job; (job = queue.shift()); ) {
      const done = await capture(pages[job.theme], job.slug, job.theme).catch((error) => console.error(job.slug, error.message));
      if (!done) console.warn("No demo:", job.slug, job.theme);
    }
  }),
);
await browser.close();

const made = new Set(await readdir(out));
const names = [...made]
  .filter((file) => !file.endsWith("-dark.webp") && made.has(file.replace(".webp", "-dark.webp")))
  .map((file) => file.replace(".webp", ""))
  .sort();
await writeFile("lib/docs-previews.json", `${JSON.stringify(names, null, 2)}\n`);
console.log(`${names.length} previews`);

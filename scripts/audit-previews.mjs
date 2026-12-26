// node scripts/audit-previews.mjs [origin] [category or prefix] [width] [theme] [--axe] [--touch] [--rtl] [--browser webkit]
// Example: node scripts/audit-previews.mjs http://localhost:3000 product 360 dark --touch --rtl --axe
import AxeBuilder from "@axe-core/playwright";
import { readdir } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium, firefox, webkit } from "playwright";

const {
  values: { axe, touch, rtl, browser: engine },
  positionals: [origin = "http://localhost:3000", prefix = "", viewport = "375", theme = "dark"],
} = parseArgs({
  allowPositionals: true,
  options: {
    axe: { type: "boolean" },
    touch: { type: "boolean", default: false },
    rtl: { type: "boolean" },
    browser: { type: "string", default: "chromium" },
  },
});
const engines = { chromium, firefox, webkit };
if (!Object.hasOwn(engines, engine)) throw new Error("Choose chromium, firefox, or webkit");
const width = Number(viewport);
if (!Number.isInteger(width) || width < 1 || !["light", "dark"].includes(theme)) {
  throw new Error("Expected a positive viewport width and light or dark theme");
}
const pages = (await readdir("content/docs", { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) =>
    /^(ai|animated|charts|components|product|shaders|icons)\/.+\.mdx$/.test(
      file,
    ),
  )
  .filter((file) => !file.endsWith("/index.mdx") && file.startsWith(prefix))
  .map((file) => file.slice(0, -4))
  .sort();
if (!pages.length) throw new Error("No matching documentation pages");

const browser = await engines[engine].launch();
let checked = 0;
let issues = 0;
async function audit() {
  const context = await browser.newContext({
    viewport: { width, height: 850 },
    colorScheme: theme,
    hasTouch: touch,
    isMobile: touch && engine !== "firefox",
    reducedMotion: "reduce",
  });
  await context.addInitScript((theme) => {
    if (window === window.top) localStorage.setItem("theme", theme);
  }, theme);
  while (pages.length) {
    const slug = pages.shift();
    // A navigation can cancel prefetches from the previous guide, especially
    // in WebKit. Give each page its own error listener and document lifetime.
    const page = await context.newPage();
    const problems = [];
    const onError = (error) => problems.push(error.message);
    page.on("pageerror", onError);
    let count = 0;
    try {
      const response = await page.goto(new URL(`/docs/${slug}`, origin).href, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
      // Scroll every example into view. Offscreen placeholders have the correct
      // width even if the actual demo overflows once React mounts it.
      const previews = page.locator('[data-slot="preview"]');
      count = await previews.count();
      for (let i = 0; i < count; i++) {
        const preview = previews.nth(i);
        await preview.evaluate((node) =>
          node.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const name = await preview.evaluate(
          (node) =>
            node.closest("[data-component-preview]")?.dataset.componentPreview,
        );
        const ready = await preview
          .locator(":scope > * > :not([data-preview-fallback])")
          .first()
          .waitFor({ state: "attached", timeout: 8000 })
          .then(
            () => true,
            () => false,
          );
        if (!ready) {
          problems.push(`${name ?? i} did not mount`);
          continue;
        }
        // Flip only the example. Give the fonts and any direction-aware
        // controls time to lay out before measuring the containing frame.
        await preview.evaluate(async (node, rtl) => {
          if (rtl) node.setAttribute("dir", "rtl");
          await document.fonts.ready;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        }, rtl);
        const overflow = await preview.evaluate(
          (node) => {
            // An intrinsic grid track can expand the whole preview beyond
            // its frame, even when the preview itself reports no overflow.
            const frame = node.parentElement;
            return Math.max(
              node.scrollWidth - node.clientWidth,
              frame ? frame.scrollWidth - frame.clientWidth : 0,
            );
          },
        );
        if (overflow > 2)
          problems.push(`${name ?? i} overflows by ${overflow}px`);
        checked++;
      }
      if (axe && count > 0) {
        // The document around a reusable preview supplies the landmarks and
        // heading hierarchy. Check all examples together for duplicate labels.
        const results = await new AxeBuilder({ page })
          .include('[data-slot="preview"]')
          .disableRules(["region", "heading-order"])
          .analyze();
        for (const { id, nodes } of results.violations) {
          problems.push(`${id} (${nodes.length}): ${nodes[0].target.join(" ")}`);
        }
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (overflow > 2) problems.push(`Page overflows by ${overflow}px`);
    } catch (error) {
      problems.push(error.message);
    } finally {
      page.off("pageerror", onError);
      await page.close();
    }
    issues += problems.length;
    console.log(JSON.stringify({ slug, count, problems }));
  }
  await context.close();
}
try {
  await Promise.all([audit(), audit(), audit()]);
} finally {
  await browser.close();
}
console.log(`Checked ${checked} mounted previews, found ${issues} issues.`);
if (issues) process.exitCode = 1;

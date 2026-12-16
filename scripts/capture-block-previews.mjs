// With the site running, use node scripts/capture-block-previews.mjs [origin] [name-prefix].
// Use "examples" as the prefix for the gallery and homepage previews.
// Capture the same routes people interact with, including their real fonts and themes.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

import { EXAMPLE_VIEWPORTS, exampleId, HONEST_UI_EXAMPLES } from "../lib/examples.ts";
import { getMarketingPreviewHref, MARKETING_BLOCKS } from "../lib/marketing/catalog.ts";
import { getSaasPreviewHref, SAAS_BLOCKS } from "../lib/saas/catalog.ts";

const origin = new URL(process.argv[2] ?? "http://localhost:3000").origin;
const prefix = process.argv[3] ?? "";
const jobs = [
  ...MARKETING_BLOCKS.map(({ name }) => ({
    name,
    collection: "marketing",
    href: getMarketingPreviewHref(name),
  })),
  ...SAAS_BLOCKS.map(({ name }) => ({ name, collection: "saas", href: getSaasPreviewHref(name) })),
  ...HONEST_UI_EXAMPLES.flatMap((example) => {
    const name = exampleId(example);
    const job = { name, collection: "examples", href: example.previewHref };
    return [job, { ...job, name: `${name}-phone`, phone: true }];
  }),
].filter(({ name, collection }) => name.startsWith(prefix) || collection === prefix);
if (!jobs.length) throw new Error(`Unknown block prefix: ${prefix}`);

async function showState(page, name) {
  // Show the controls that distinguish the headers, not three copies of a hero.
  if (name === "navigation-product") {
    const menu = page.getByRole("button", { name: "Product", exact: true });
    await menu.click();
    await page
      .getByRole("link", { name: /^Documents/ })
      .first()
      .waitFor();
  } else if (name === "navigation-editorial") {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.getByRole("button", { name: "Close menu" }).waitFor();
  } else if (name === "footer-minimal") {
    await page.getByRole("button", { name: /incidents/ }).click();
  } else if (name === "faq-split") {
    await page.locator("main button[aria-expanded=false]").first().click();
  }
}

async function capture(page, { name, collection, href, phone }, theme) {
  const example = collection === "examples";
  const compact = name.startsWith("logos-") || name.startsWith("footer-");
  const width = name === "logos-quiet-row" ? 704 : compact ? 960 : 1200;
  // The preview should line up with LiveApp when the pointer enters the frame.
  const viewport = example
    ? EXAMPLE_VIEWPORTS[phone ? "phone" : "desktop"]
    : { width, height: width * 0.75 };
  await page.setViewportSize(viewport);
  // Keep the calendar on a populated Wednesday even when the images are regenerated.
  if (name.startsWith("calendar")) {
    await page.clock.setFixedTime(new Date("2026-12-16T13:24:00-05:00"));
  }
  const response = await page.goto(href, { waitUntil: "load", timeout: 120_000 });
  if (!response.ok()) throw new Error(`${name}: HTTP ${response.status()}`);
  await page
    .locator(example ? "main" : "#top")
    .first()
    .waitFor({ state: "attached" });
  const center = collection === "marketing" && !name.startsWith("navigation-");
  await page.addStyleTag({
    content: `nextjs-portal {display:none!important}
      ${center ? "#top {display:flex; flex-direction:column; justify-content:center} #top > * {flex-shrink:0}" : ""}`,
  });
  await page.waitForFunction(
    (expected) => document.documentElement.classList.contains(expected),
    theme,
  );
  await page.evaluate(() => document.fonts.ready);
  await showState(page, name);
  await page.evaluate(async () => {
    const visible = Array.from(document.images).filter((image) => {
      const bounds = image.getBoundingClientRect();
      return (
        bounds.width &&
        bounds.top < innerHeight &&
        bounds.left < innerWidth &&
        bounds.right > 0 &&
        bounds.bottom > 0
      );
    });
    await Promise.race([
      Promise.all(visible.map((image) => image.decode())),
      new Promise((_, reject) => setTimeout(() => reject(new Error("Images did not load")), 10_000)),
    ]);
    await Promise.allSettled(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.playState === "running" && animation.effect?.getComputedTiming().endTime < 1000,
        )
        .map((animation) => animation.finished),
    );
  });
  await page.waitForTimeout(350);
  const shot = await page.screenshot({ animations: "disabled", scale: "device" });
  if (example) {
    const stem = theme === "dark" ? `${name}-dark` : name;
    if (name === "recto") {
      await sharp(shot).resize(1440).png({ compressionLevel: 9 }).toFile(`public/examples/${stem}.png`);
    }
    const webp = { quality: 91, smartSubsample: true };
    if (!phone) {
      const standard = theme === "dark" ? `${name}-1x-dark` : `${name}-1x`;
      await sharp(shot).resize(viewport.width).webp(webp).toFile(`public/landing/${standard}.webp`);
    }
    await sharp(shot).webp(webp).toFile(`public/landing/${stem}.webp`);
  } else {
    await sharp(shot)
      .resize(880, 660)
      .webp({ quality: 88 })
      .toFile(`public/${collection}/previews/${name}-${theme}.webp`);
  }
  console.log(`${name} ${theme}`);
}

const browser = await chromium.launch();
const errors = [];
try {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({
      baseURL: origin,
      colorScheme: theme,
      reducedMotion: "reduce",
      deviceScaleFactor: 2,
      locale: "en-US",
      timezoneId: "America/New_York",
    });
    context.setDefaultTimeout(10_000);
    await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: Math.min(3, queue.length) }, async () => {
        const page = await context.newPage();
        page.on("pageerror", (error) => errors.push(`${page.url()}: ${error.message}`));
        while (queue.length) {
          const job = queue.shift();
          try {
            if (job.collection !== "examples")
              await mkdir(`public/${job.collection}/previews`, { recursive: true });
            await capture(page, job, theme);
          } catch (error) {
            errors.push(`${job.name} ${theme}: ${error.message}`);
          }
        }
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
if (errors.length) throw new Error(errors.join("\n"));

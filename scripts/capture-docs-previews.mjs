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

// Exercise only local demo controls. These states show the feature in use,
// including the result of an action and the corrections a paste needs.
async function showProductState(page, stage, slug) {
  const button = (name) => stage.getByRole("button", { name, exact: true });
  switch (slug) {
    case "product/audit-log": {
      const search = stage.getByRole("searchbox");
      await search.fill("Northwind");
      await search.blur();
      break;
    }
    case "product/async-action":
      await button("Archive Docs refresh").click();
      await button("Undo").waitFor();
      break;
    case "product/file-upload":
      await button("Try a sample file").click();
      await button("Remove meadow-shot.png").waitFor();
      break;
    case "product/paste-table":
      await stage.getByRole("textbox").fill([
        "Name\tEmail\tSeats\tStart date",
        "Ana Ruiz\tana@northwind.example\t12\t3/4/2026",
        "Li Wei\tli.wei@northwind\t20\t3/8/2026",
      ].join("\n"));
      await button("Preview rows").click();
      await button("Next problem").waitFor();
      break;
    case "product/undoable-action":
      await button("Archive 3 read").click();
      await stage.locator('[data-slot="undo-bar-entry"]').waitFor();
      break;
    case "product/date-range-picker": {
      // The calendar opens in a portal outside the demo stage. Capture it on
      // the same plain surface without including the docs navigation.
      await stage.locator('[data-slot="date-range-trigger"]').click();
      const calendar = page.locator('[data-slot="popover-content"]');
      await calendar.waitFor();
      await calendar.evaluate((popup) => {
        popup.style.boxShadow = "0 0 0 100vmax var(--hui-color-background-base-primary)";
      });
      return calendar;
    }
    default:
      return null;
  }
  await page.mouse.move(0, 0);
  return null;
}

async function settle(surface) {
  await surface.evaluate(async (element) => {
    await document.fonts.ready;
    const transitions = element.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().endTime < 1000);
    await Promise.allSettled(transitions.map((a) => a.finished));
  });
}

// Extend the preview's own background where a full form or table needs space.
async function fitPreview(shot, file) {
  // Stay inside the stage when a fractional boundary rounds out to a page pixel.
  const [r, g, b] = await sharp(shot).extract({ left: 4, top: 4, width: 1, height: 1 }).raw().toBuffer();
  await sharp(shot)
    .resize(WIDTH * 1.5, HEIGHT * 1.5, { fit: "contain", background: { r, g, b } })
    .webp({ quality: 84 })
    .toFile(file);
}

// Keep the composer, footer and controls on a card in the picture. The
// shorter demos need space above and below, the taller ones at the sides.
async function captureAI(page, stage, slug, file) {
  if (slug === "ai/trace-waterfall") {
    await stage.getByRole("button", { name: "Close span details" }).click();
  }
  if (slug === "ai/records-table") {
    await stage.getByRole("button", { name: /^Try again:/ }).click();
  }
  if (slug === "ai/thinking-state") {
    const toggle = stage.locator('[data-slot="thinking-state-trigger"]');
    await toggle.waitFor();
    if (await toggle.getAttribute("aria-expanded") === "false") await toggle.click();
  }
  if (slug === "ai/generative/state") {
    await stage.getByRole("button", { name: "Add one" }).click();
    await stage.getByRole("button", { name: "Save snapshot" }).click();
  }
  await page.mouse.move(0, 0);
  await settle(stage);
  const clip = await stage.evaluate((element) => {
    const frame = element.querySelector("[data-align]");
    frame.style.minHeight = "0";
    frame.style.maxHeight = "none";
    // Long documents and forms continue below the thumbnail.
    if (frame.offsetHeight > 640) {
      frame.style.maxHeight = "480px";
      frame.style.overflow = "hidden";
      frame.style.maskImage = "linear-gradient(black 88%, transparent)";
    }
    // Fractional bounds can include a strip of the page behind the demo.
    const { left, right, top, bottom } = element.getBoundingClientRect();
    const x = Math.ceil(scrollX + left) + 1;
    const y = Math.ceil(scrollY + top) + 1;
    return {
      x,
      y,
      width: Math.floor(scrollX + right) - x - 1,
      height: Math.floor(scrollY + bottom) - y - 1,
    };
  });
  const shot = await page.screenshot({ clip, fullPage: true });
  await fitPreview(shot, file);
}

// Show what opens, including its trigger when it helps explain the interaction.
// Crop real, settled controls so the gallery stays current with both themes.
const componentPopups = {
  "components/alert-dialog": "alert-dialog-popup",
  "components/autocomplete": "autocomplete-positioner",
  "components/combobox": "combobox-popup",
  "components/context-menu": "context-menu-content",
  "components/dialog": "dialog-popup",
  "components/drawer": "drawer-popup",
  "components/menu": "menu-popup",
  "components/menubar": "menubar-content",
  "components/navigation-menu": "navigation-menu-popup",
  "components/popover": "popover-content",
  "components/preview-card": "preview-card-content",
  "components/select": "select-content",
  "components/sheet": "sheet-popup",
  "components/toast": "toast-viewport",
  "components/tooltip": "tooltip-content",
};

async function capturePopup(page, stage, slug, file) {
  const original = page.viewportSize();
  const sheet = slug === "components/sheet";
  const drawer = slug === "components/drawer";
  const part = componentPopups[slug];
  const popup = page.locator(part === "toast-viewport"
    ? '[data-slot="toast-viewport"] > [data-position]'
    : `[data-slot="${part}"]`).first();
  try {
    if (sheet) await page.setViewportSize({ ...original, height: 364 });
    await stage.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const targets = [popup];
    if (slug === "components/autocomplete" || slug === "components/combobox") {
      const input = stage.getByRole("combobox");
      const combo = slug === "components/combobox";
      await input.fill(combo ? "ar" : "me");
      await input.press("ArrowDown");
      targets.push(stage.locator(combo ? '[data-slot="field"]' : '[data-slot="input-control"]').first());
    } else if (slug === "components/context-menu") {
      const canvas = stage.locator('[data-slot="context-menu-trigger"]');
      await canvas.click({ button: "right", position: { x: 128, y: 16 } });
      targets.push(canvas);
    } else if (slug === "components/preview-card" || slug === "components/tooltip") {
      // Keyboard focus keeps the hint open while hiding the page around it.
      const trigger = slug === "components/tooltip"
        ? stage.getByRole("button", { name: "Copy link" })
        : stage.locator('[data-slot="preview-card-trigger"]');
      await page.keyboard.press("Tab");
      await trigger.focus();
      targets.push(trigger.locator(".."));
    } else if (slug === "components/navigation-menu") {
      await stage.getByRole("button", { name: "Product", exact: true }).press("Enter");
      targets.push(stage.locator('[data-slot="navigation-menu"]'));
    } else {
      const button = stage.locator("button").first();
      await button.click();
      if (slug === "components/select") targets.push(stage.locator('[data-slot="field"]').first());
      if (slug === "components/menubar") targets.push(stage.locator('[data-slot="menubar"]'));
      if (slug === "components/menu") targets.push(button.locator(".."));
    }
    await page.mouse.move(0, 0);
    await popup.waitFor({ state: "visible", timeout: 6000 });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await settle(popup);
    for (const target of targets) await target.evaluate(el => el.setAttribute("data-preview-surface", ""));
    // Dialog portals sit outside the example stage. Isolate them from the docs
    // chrome without moving or copying the controls themselves.
    await page.addStyleTag({ content: `
      body * { visibility: hidden !important; }
      [data-preview-surface], [data-preview-surface] * { visibility: visible !important; caret-color: transparent !important; }
      body { background: var(--background) !important; }
      [data-slot="context-menu-trigger"] > span { opacity: 0 !important; }
      [data-slot="sheet-backdrop"], [data-slot="drawer-backdrop"] { visibility: visible !important; }
      [data-slot="toast-viewport"] { right: calc(50% - 180px) !important; bottom: 50% !important; }
    ` });
    const clip = await page.evaluate(({ sheet, drawer }) => {
      const rects = [...document.querySelectorAll("[data-preview-surface]")].map(el => el.getBoundingClientRect());
      const left = Math.min(...rects.map(r => r.left));
      const right = Math.max(...rects.map(r => r.right));
      const top = Math.min(...rects.map(r => r.top));
      const bottom = Math.max(...rects.map(r => r.bottom));
      const width = Math.ceil(Math.max(right - left + 64, (bottom - top + 48) * 1.6));
      if (sheet) return { x: innerWidth - innerHeight * 1.6, y: 0, width: innerHeight * 1.6, height: innerHeight };
      if (drawer) return { x: (innerWidth - width) / 2, y: innerHeight - width / 1.6, width, height: width / 1.6 };
      return { x: (left + right - width) / 2, y: (top + bottom - width / 1.6) / 2, width, height: width / 1.6 };
    }, { sheet, drawer });
    const shot = await page.screenshot({ clip, caret: "hide", animations: "disabled" });
    await sharp(shot).resize(WIDTH * 1.5, HEIGHT * 1.5).webp({ quality: 86 }).toFile(file);
  } finally {
    if (sheet) await page.setViewportSize(original);
  }
}

async function capture(page, slug, theme) {
  const name = slug.replace(/\/static$/, "").replaceAll("/", "-");
  const file = path.join(out, `${name}${theme === "dark" ? "-dark" : ""}.webp`);
  await page.goto(`${origin}/docs/${slug}`, { waitUntil: "load", timeout: 120_000 });
  if (slug.startsWith("charts/") && new URL(page.url()).pathname.replace(/\/$/, "") !== `/docs/${slug}`) {
    throw new Error(`Expected /docs/${slug}, got ${page.url()}`);
  }
  await page.addStyleTag({
    content: `
      nextjs-portal, [class*="notchLayer"], [class*="bottomBlur"], [class*="demoBar"] { display: none !important }
      [class*="demoFrame"]::before { content: none !important }
      [class*="demoFrame"] { background: var(--background) !important }
      [class*="demoStage"] { border-radius: 0 !important; box-shadow: none !important }
      ${/^(shaders|ai)\//.test(slug) ? "" : '[class*="demoStage"] [data-align]:has(> [data-slot="preview"]) { min-height: 480px !important }'}
      ${slug.startsWith("charts/") && slug.endsWith("/static")
        ? '[class*="demoStage"] [data-align] { aspect-ratio: 8 / 5; min-height: 0 !important }'
        : ""}
      ${slug.startsWith("ai/generative/") ? '[class*="demoStage"] { padding: 24px }' : ""}
    `,
  });
  const stage = page.locator('[class*="demoStage"]').first();
  if (!(await stage.count())) return false;
  await stage.scrollIntoViewIfNeeded();
  if (slug === "components/skeleton") {
    await stage.locator('[data-slot="skeleton"]').first().waitFor();
    await settle(stage);
  } else {
    await page.waitForTimeout(3500);
  }
  if (slug === "components/progress") {
    await stage.getByRole("button", { name: "Start import" }).click();
    // The progress value changes every 400ms. Poll on frames so a retry
    // interval cannot skip over the desired value.
    await page.waitForFunction(() =>
      document.querySelector('[class*="demoStage"] [role="progressbar"][aria-valuenow="60"]'),
    );
    await stage.getByRole("button", { name: "Pause" }).click();
    await page.mouse.move(0, 0);
    await settle(stage);
  }
  if (slug === "components/otp-field") {
    await stage.locator('[data-slot="otp-field-input"]').first().pressSequentially("482");
    await settle(stage);
  }
  if (slug === "components/input") {
    await stage.getByRole("textbox", { name: "Email address" }).fill("ada@example.com");
    await settle(stage);
  }
  if (slug === "components/input-group") {
    const search = stage.getByRole("searchbox");
    await search.fill("Desk lamp");
    await search.blur();
    await settle(stage);
  }
  if (Object.hasOwn(componentPopups, slug)) {
    await capturePopup(page, stage, slug, file);
    return true;
  }
  if (slug.startsWith("ai/")) {
    await captureAI(page, stage, slug, file);
    return true;
  }
  const popup = slug.startsWith("product/") ? await showProductState(page, stage, slug) : null;
  if (slug.startsWith("product/")) await settle(popup ?? stage);
  const fitControls = /^(components|product)\//.test(slug);
  const clip = await (popup ?? stage).evaluate((element, fitControls) => {
    const box = element.getBoundingClientRect();
    if (element.dataset.slot === "popover-content") {
      const width = Math.max(box.width + 56, (box.height + 48) * 1.6);
      const height = width / 1.6;
      return {
        x: scrollX + box.left - (width - box.width) / 2,
        y: scrollY + box.top - (height - box.height) / 2,
        width,
        height,
      };
    }
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const node of element.querySelectorAll('[data-slot="preview"] *')) {
      const rect = node.getBoundingClientRect();
      const media = /^(canvas|svg|img|video)$/i.test(node.tagName);
      if (rect.width < 2 || rect.height < 2 || (!media && rect.width > box.width - 30)) continue;
      const style = getComputedStyle(node);
      if (style.visibility === "hidden") continue;
      // Empty centering wrappers and translated fills don't paint their
      // whole bounding box. Measure the controls and tracks inside instead.
      if (fitControls) {
        if (node.matches('[data-slot="progress-indicator"], [data-slot="meter-indicator"]')) continue;
        const wrapper = node.childElementCount && !media && rect.width > box.width - 60
          && style.borderWidth === "0px" && style.backgroundColor === "rgba(0, 0, 0, 0)"
          && style.backgroundImage === "none" && style.boxShadow === "none"
          && ![...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim());
        if (wrapper) continue;
      }
      left = Math.min(left, Math.max(rect.left, box.left));
      top = Math.min(top, Math.max(rect.top, box.top));
      right = Math.max(right, Math.min(rect.right, box.right));
      bottom = Math.max(bottom, Math.min(rect.bottom, box.bottom));
    }
    if (left === Infinity) [left, top, right, bottom] = [box.left, box.top, box.right, box.bottom];
    const contentHeight = bottom - top + 48;
    const width = Math.min(box.width, box.height * 1.6,
      Math.max(400, right - left + 72, Math.min(contentHeight * 1.6, fitControls ? box.width : 560)));
    const height = Math.min(box.height, Math.max(width / 1.6, fitControls ? contentHeight : 0));
    const fits = bottom - top + 32 <= height;
    const x = (left + right) / 2 - width / 2;
    const y = fits ? (top + bottom) / 2 - height / 2 : top - 24;
    return {
      x: scrollX + Math.max(box.left, Math.min(x, box.right - width)),
      y: scrollY + Math.max(box.top, Math.min(y, box.bottom - height)),
      width,
      height,
    };
  }, fitControls);
  const shot = await page.screenshot({ clip, fullPage: true });
  if (fitControls && clip.height > clip.width / 1.6) {
    await fitPreview(shot, file);
    return true;
  }
  await sharp(shot)
    .resize(WIDTH * 1.5, HEIGHT * 1.5, { fit: "cover", position: "top" })
    .webp({ quality: fitControls ? 86 : 74 })
    .toFile(file);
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

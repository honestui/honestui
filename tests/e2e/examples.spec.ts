import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const examples = [
  ["Software Landing Page", "/examples/recto"],
  ["Analytics Dashboard", "/examples/analytics-dashboard"],
  ["AI Chat", "/examples/ai-chat"],
  ["Calendar", "/examples/calendar"],
  ["Mail", "/examples/mail"],
  ["File Manager", "/examples/file-manager"],
];

test("examples gallery links to every example", async ({ page }) => {
  await page.goto("/docs/examples");

  await expect(page.getByRole("heading", { name: "Examples", level: 1 })).toBeVisible();
  await expect(page.locator('[data-slot="card"]')).toHaveCount(examples.length);
  for (const [name, path] of examples) {
    await expect(page.getByRole("link", { name: `Preview ${name}` })).toHaveAttribute("href", path);
  }
});

test("the Markdown gallery links to the same six live examples", async ({ request }) => {
  const index = await request.get("/llms.txt");
  expect(await index.text()).toContain("/docs/examples.md)");
  const gallery = await request.get("/docs/examples.md");
  expect(gallery.ok()).toBe(true);
  const markdown = await gallery.text();
  expect(markdown).not.toContain("<ExamplesGrid");
  const links = [...markdown.matchAll(/^- \[(.+?)\]\((https?:\/\/[^)]+)\)/gm)];
  expect(links.map(([, name, url]) => [name, new URL(url).pathname])).toEqual(examples);
});

test("retired examples redirect to the gallery", async ({ request }) => {
  for (const name of [
    "crm-customer-list",
    "ai-assistant-workspace",
    "coding-agent-session",
    "workspace-settings",
    "data-import",
    "inventory-orders",
    "project-board",
    "voice-assistant",
    "agent-observability",
    "creative-studio",
    "signup-onboarding",
  ]) {
    const response = await request.get(`/examples/${name}`, { maxRedirects: 0 });
    expect(response.status(), name).toBe(308);
    expect(response.headers().location).toBe("/docs/examples");
  }
});

for (const [device, suffix, scale] of [
  ["desktop", "-1x", 1],
  ["high-density desktop", "", 2],
  ["phone", "-phone", 2],
] as const) {
  test.describe(`${device} gallery`, () => {
    test.use({ deviceScaleFactor: scale });

    test(`every ${device} preview loads the right image in both themes`, async ({ page }) => {
      const phone = device === "phone";
      if (phone) await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/docs/examples");
      for (const theme of ["light", "dark"]) {
        await page.evaluate((next) => localStorage.setItem("theme", next), theme);
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        for (const [name, path] of examples) {
          const id = path.split("/").at(-1);
          const image = page.locator(`#${id} img:visible`);
          await image.scrollIntoViewIfNeeded();
          const stem = `${id}${suffix}`;
          const filename = `/landing/${stem}${theme === "dark" ? "-dark" : ""}.webp`;
          await expect(image).toHaveAttribute("alt", /.+/);
          await expect
            .poll(
              () =>
                image.evaluate((img: HTMLImageElement) => {
                  if (!img.naturalWidth) return "";
                  return new URL(img.currentSrc).pathname;
                }),
              { message: name },
            )
            .toBe(filename);
          const frame = (await image.boundingBox())!;
          expect(frame.height / frame.width).toBeCloseTo(phone ? 490 / 390 : 850 / 1360, 2);
        }
      }
    });
  });
}

test("analytics dashboard gallery card opens the dashboard", async ({ page }) => {
  await page.goto("/docs/examples");
  await page.getByRole("link", { name: "Preview Analytics Dashboard" }).click();

  await expect(page).toHaveURL(/\/examples\/analytics-dashboard$/);
  await expect(page.getByRole("heading", { name: "Analytics", exact: true })).toBeVisible();
});

test("analytics dashboard updates currency and comparison across the report", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  const metrics = page.getByRole("region", { name: "Key metrics" });
  await expect(metrics).toContainText("$128,420");
  await page.getByRole("combobox", { name: "Currency" }).click();
  await page.getByRole("option", { name: "EUR" }).click();
  await expect(metrics).toContainText("€120,715");
  await expect(page.getByRole("table")).toContainText("€902.40");
  await page.getByRole("combobox", { name: "Comparison" }).click();
  await page.getByRole("option", { name: "No comparison" }).click();
  await expect(metrics).not.toContainText("vs prior");
  await expect(page.locator("[data-chart]")).not.toContainText("Oct 19");
});

test("analytics dashboard shows revenue by pointer and keyboard", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  const chart = page.locator("[data-chart]");
  await expect(chart).toContainText("$124,800");
  await chart.hover({ position: { x: 1, y: 120 } });
  await expect(chart).toContainText("$114,240");
  await page.getByRole("slider", { name: "Revenue date" }).press("ArrowRight");
  await expect(chart).toContainText("$115,760");
});

test("analytics dashboard filters transactions by date and customizes panels", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Date range" }).click();
  await page.getByRole("button", { name: "Last 7 days" }).click();
  await expect(page.getByRole("button", { name: "Date range" })).toContainText("Nov 24");
  await page.getByRole("button", { name: "View all transactions" }).click();
  await expect(page).toHaveURL(/#transactions$/);
  await expect(page.getByRole("row")).toHaveCount(9);
  await page.goBack();
  await page.getByRole("button", { name: "Customize" }).click();
  await page.getByRole("switch", { name: "MRR movements" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "MRR movements" })).toHaveCount(0);
});

test("analytics dashboard restores saved filters and switches themes", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  await page.getByRole("combobox", { name: "Currency" }).click();
  await page.getByRole("option", { name: "GBP" }).click();
  await page.getByRole("button", { name: "Save report" }).click();
  await expect(page.getByText("Report saved on this device")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Manage reports" }).click();
  await page.getByRole("button", { name: /GBP/ }).click();
  await expect(page.getByRole("combobox", { name: "Currency" })).toContainText("GBP");
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("analytics dashboard fits laptop screens without clipping cards", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  for (const [width, height] of [[1024, 640], [1280, 720], [1440, 820], [1512, 900]]) {
    await page.setViewportSize({ width, height });
    const cards = page.locator("main [data-slot=card]");
    await expect(cards).toHaveCount(8);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    expect(await cards.evaluateAll(items => items.every(card =>
      card.scrollHeight <= card.clientHeight + 1 && card.getBoundingClientRect().bottom <= innerHeight
    ))).toBe(true);
  }
});

test("analytics dashboard centers command search in the viewport", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  const dialog = page.getByRole("dialog", { name: "Search" });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 820 });
    if (width === 1440) await page.keyboard.press("Meta+k");
    else await page.getByRole("button", { name: "Search" }).click();
    const input = dialog.getByRole("textbox");
    await expect(input).toBeFocused();
    for (const query of ["", "revenue by plan"]) {
      await input.fill(query);
      const box = await dialog.boundingBox();
      expect(box!.x + box!.width / 2).toBeCloseTo(width / 2, 0);
      expect(box!.y + box!.height / 2).toBeCloseTo(410, 0);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
});

test("analytics dashboard opens linked reports from search and notifications", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Search" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").fill("revenue by plan");
  await dialog.getByRole("textbox").press("Enter");
  await expect(page).toHaveURL(/#revenue-by-plan$/);
  await expect(page.getByRole("table")).toContainText("$52,992");
  await page.getByRole("main").getByRole("button", { name: "Subscriptions", exact: true }).click();
  await expect(page.getByRole("table")).toContainText("1,248");
  await page.getByRole("button", { name: "Notifications" }).click();
  await dialog.getByRole("button", { name: "Mark all as read" }).click();
  await expect(dialog).toContainText("All caught up");
  await dialog.getByRole("button", { name: /Revenue summary/ }).click();
  await expect(page).toHaveURL(/#mrr-movements$/);
  await expect(page.getByRole("main")).toContainText("$14,180");
});

test("analytics dashboard keeps account actions anchored and help in the workspace", async ({page}) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  for (const name of [/Forma Studio/, /Alex Morgan/]) {
    await page.getByRole("button", {name}).click();
    await expect(page.locator('[data-slot="popover-content"]')).toBeVisible();
    await expect(page.locator('[data-slot="dialog-backdrop"]')).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="popover-content"]')).toHaveCount(0);
  }
  await page.getByRole("button", {name:"Help & support"}).click();
  await expect(page.getByRole("main")).toContainText("How do I compare dates?");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", {name:"Help & support"})).toBeVisible();
});

test("analytics dashboard fits a phone and downloads its data", async ({ page }) => {
  await page.goto("/examples/analytics-dashboard", { waitUntil: "networkidle" });
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe("relay-2026-11-01-to-2026-11-30.csv");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("examples sidebar lists every example and follows the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/examples");
  const nav = page.getByRole("navigation", { name: "Documentation" });
  const current = nav.locator("[aria-current]");
  await expect(current).toHaveText("Overview");
  await nav.getByRole("link", { name: "Calendar" }).click();
  await expect(page).toHaveURL(/#calendar$/);
  await expect(page.locator("#calendar")).toBeInViewport({ ratio: 0.9 });
  await expect(current).toHaveText("Calendar");
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 99999);
  await expect(current).toHaveText("File Manager");
  await nav.getByRole("link", { name: "Overview" }).click();
  await expect(current).toHaveText("Overview");
  await page.goto("/docs/examples#ai-chat");
  await page.reload();
  await expect(page.locator("#ai-chat")).toBeInViewport({ ratio: 0.9 });
  await expect(current).toHaveText("AI Chat");
});

test("examples pages have no detectable WCAG A or AA violations", async ({ page }) => {
  // Read the settled colors, including text with a staggered entrance.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/examples");
  for (const theme of ["light", "dark"] as const) {
    await page.evaluate((active) => localStorage.setItem("theme", active), theme);
    for (const path of ["/docs/examples", ...examples.map(([, href]) => href)]) {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const results = await new AxeBuilder({ page })
        .withTags([
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22a",
          "wcag22aa",
        ])
        .analyze();

      expect(results.violations, `${path} (${theme})`).toEqual([]);
    }
  }
});

test("the dashboard registry ships all six screens and their local imports", async ({ request }) => {
  const response = await request.get("/r/analytics-dashboard.json");
  expect(response.ok()).toBeTruthy();
  const { files } = await response.json() as { files: { target: string; content: string }[] };
  const targets = new Set(files.map((file) => file.target));
  for (const route of ["dashboard", "analytics", "customers", "revenue", "reports", "settings"]) {
    expect(targets.has(`app/(dashboard)/${route}/page.tsx`)).toBe(true);
  }
  for (const { content } of files) {
    expect(content).not.toMatch(/PagePlaceholder|@\/registry\//);
    for (const [, path] of content.matchAll(/from ["']@\/((?:components|lib)\/dashboard\/[^"']+)["']/g)) {
      expect(targets.has(path + ".tsx") || targets.has(path + ".ts"), path).toBe(true);
    }
  }
});

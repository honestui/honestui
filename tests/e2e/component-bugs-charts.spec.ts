import path from "node:path";
import { expect, test as base, type Page } from "@playwright/test";
import { build } from "esbuild";

type Text = { text: string; x: number; y: number; width: number; height: number };
type Harness = {
  mount: (id: string) => void;
  texts: () => Text[];
  covered: (type: string) => string[];
  extent: () => [number, number];
  fills: () => Record<string, string>;
  nodeOrder: () => string[];
  image: () => string;
  pixel: (x: number, y: number) => number[];
};
declare const harness: Harness;

/** Chart setups the docs previews do not cover, bundled once and mounted on an otherwise empty page. */
const test = base.extend<object, { bundle: string }>({
  bundle: [
    async ({}, provide) => {
      const result = await build({
        entryPoints: [path.resolve("tests/e2e/fixtures/component-bugs-charts.tsx")],
        bundle: true,
        write: false,
        outdir: "out",
        format: "iife",
        jsx: "automatic",
        define: { "process.env.NODE_ENV": '"development"', "process.env": "{}" },
        logLevel: "silent",
      });
      await provide(result.outputFiles[0].text);
    },
    { scope: "worker", timeout: 120_000 },
  ],
});

async function mount(page: Page, bundle: string, id: string, theme = "light") {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const source = await (await page.request.get("/examples/analytics-dashboard")).text();
  const styles = [...new Set(source.match(/\/_next\/static\/[^"\\]+\.css[^"\\]*/g) ?? [])];
  await page.route("**/__component-bugs__", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en" class="${theme}" data-theme="${theme}"><head>${styles
        .map((href) => `<link rel="stylesheet" href="${href}">`)
        .join("")}</head><body><main id="root"></main></body></html>`,
    }),
  );
  await page.goto("/__component-bugs__");
  await page.addScriptTag({ content: bundle });
  await page.evaluate((name) => harness.mount(name), id);
  await expect(page.locator("[data-chart]")).toBeVisible();
  // Charts draw in an effect, then on the next frame.
  if (id !== "tracker") await expect(page.locator("canvas").first()).toBeVisible();
  await page.waitForTimeout(400);
}

test("a config icon replaces the marker in the legend and tooltip", async ({ page, bundle }) => {
  await mount(page, bundle, "icons");
  const legend = page.getByRole("group", { name: "Chart legend" });
  await expect(legend.getByTestId("star")).toBeVisible();
  await page.mouse.move(320, 160);
  await page.mouse.move(325, 165);
  await expect(page.locator("div.min-w-32").getByTestId("star")).toBeVisible();
});

test("curve types draw distinct lines, and the monotone names are aliases", async ({ page, bundle }) => {
  const images: Record<string, string> = {};
  for (const type of ["linear", "step", "smooth", "bump", "monotone", "monotoneX", "monotoneY", "natural"]) {
    await mount(page, bundle, `curve-${type}`);
    images[type] = await page.evaluate(() => harness.image());
  }
  expect(new Set(Object.values(images)).size).toBe(6);
  expect(images.monotoneX).toBe(images.monotone);
  expect(images.monotoneY).toBe(images.monotone);
});

test("scatter axis titles stay on the canvas, off the ticks, and off the legend", async ({ page, bundle }) => {
  await mount(page, bundle, "scatter-axes");
  const texts = await page.evaluate(() => harness.texts());
  const title = texts.find(({ text }) => text === "Energy use") as Text;
  const ticks = texts.filter(({ text }) => text.includes("kilowatt"));
  expect(ticks.length).toBeGreaterThan(1);
  expect(title.x).toBeGreaterThanOrEqual(0);
  expect(title.x + title.width).toBeLessThanOrEqual(Math.min(...ticks.map(({ x }) => x)));

  const bottom = texts.find(({ text }) => text === "Floor area") as Text;
  const canvas = await page.locator("canvas").boundingBox();
  const legend = await page.getByRole("group", { name: "Chart legend" }).boundingBox();
  expect((canvas?.y ?? 0) + bottom.y + bottom.height).toBeLessThanOrEqual(legend?.y ?? 0);
});

for (const kind of ["line", "area"]) {
  test(`${kind}: the value axis covers its own dataKey`, async ({ page, bundle }) => {
    await mount(page, bundle, `${kind}-range`);
    expect((await page.evaluate(() => harness.extent()))[1]).toBeGreaterThanOrEqual(90);
  });
}

test("a loading chart draws the same shape every time", async ({ page, bundle }) => {
  // Every placeholder reads the same random source, so it must not be the browser's.
  await page.addInitScript(() => {
    const random = Math.random;
    Math.random = () => {
      if (new Error().stack?.includes("getLoadingData")) document.documentElement.dataset.random = "used";
      return random();
    };
  });
  await mount(page, bundle, "line-loading");
  await expect(page.locator("html")).not.toHaveAttribute("data-random", "used");
});

test("a loading treemap follows the dark theme", async ({ page, bundle }) => {
  await mount(page, bundle, "treemap-loading", "dark");
  // The corner between two rounded tiles shows the page through it.
  const pixels = await page.evaluate(() =>
    [60, 200, 320, 450, 600].map((x) => harness.pixel(x, 40)),
  );
  for (const [r, , , alpha] of pixels) expect((r * alpha) / 255).toBeLessThan(120);
});

test("heatmap values contrast with their cell", async ({ page, bundle }) => {
  await mount(page, bundle, "heatmap");
  const fills = await page.evaluate(() => harness.fills());
  expect(fills["0"]).toBeTruthy();
  expect(fills["0"]).not.toBe(fills["10"]);
});

test("a config key with spaces and symbols keeps its color", async ({ page, bundle }) => {
  await mount(page, bundle, "spaces");
  const [r, g, b] = await page.evaluate(() => harness.pixel(100, 150));
  expect([r, g, b]).toEqual([37, 99, 235]);
  const marker = page.getByText("Bread").locator("div");
  await expect(marker).toHaveCSS("background-color", "rgb(220, 38, 38)");
});

test("a bullet target without colors takes the foreground", async ({ page, bundle }) => {
  await mount(page, bundle, "bullet");
  // 80 on a scale that ends at 100, in a plot from 128 to 628.
  const row = await page.evaluate(() => [300, 400, 500, 510, 515, 520, 525, 530, 535].map((x) => harness.pixel(x, 180)));
  expect(row.some(([r, g, b, alpha]) => alpha > 200 && r < 40 && g < 40 && b < 40)).toBe(true);
  const marker = page.getByText("Goal").locator("div");
  await expect(marker).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("clickable tracker blocks are buttons inside list items", async ({ page, bundle }) => {
  await mount(page, bundle, "tracker");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("listitem").getByRole("button")).toHaveCount(3);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Wed: Up" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Home");
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Wed: Up" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-clicked", "Tue Mon Wed ");
});

for (const id of ["funnel", "funnel-horizontal"]) {
  test(`${id}: tapered labels stay off steep stages`, async ({ page, bundle }) => {
    await mount(page, bundle, id);
    expect((await page.evaluate(() => harness.texts())).length).toBeGreaterThan(5);
    expect(await page.evaluate(() => harness.covered("polygon"))).toEqual([]);
  });
}

test("a sankey keeps the given node order", async ({ page, bundle }) => {
  await mount(page, bundle, "sankey");
  const order = await page.evaluate(() => harness.nodeOrder());
  expect(order.indexOf("Small")).toBeLessThan(order.indexOf("Big"));
  expect(order.indexOf("A")).toBeLessThan(order.indexOf("B"));
});

for (const name of ["b-market-share-echarts-pie-chart", "b-revenue-mix-echarts-pie-chart"]) {
  test(`${name} fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/charts/pie-chart/blocks");
    const host = page.locator(`[data-component-preview="${name}"]`).first();
    await host.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(host.locator("canvas").first()).toBeVisible();
    const block = host.locator("[data-chart]").locator("xpath=../..");
    const overflow = await block.evaluate((element) =>
      [...element.querySelectorAll("span")].filter((child) => {
        const box = child.getBoundingClientRect();
        const outer = element.getBoundingClientRect();
        // Inside the block's 16px padding, and on one line.
        return box.right > outer.right - 15 || box.bottom > outer.bottom - 15 || box.height > 24;
      }).length,
    );
    expect(overflow).toBe(0);
  });
}

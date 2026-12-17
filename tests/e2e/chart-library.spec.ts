import { expect, test, type Page } from "@playwright/test";

const charts = [
  "box-plot",
  "bump-chart",
  "choropleth-map",
  "dumbbell-chart",
  "gantt-chart",
  "histogram",
  "network-graph",
  "range-bar-chart",
  "slope-chart",
  "sunburst-chart",
  "violin-plot",
  "waffle-chart",
];

test.use({ contextOptions: { reducedMotion: "reduce" } });

function preview(page: Page, name: string) {
  return page.locator(`[data-component-preview="${name}"]`);
}

for (const slug of charts) {
  test(`${slug} has a keyboard-accessible default, variants, loading state, and complete examples`, async ({
    page,
  }) => {
    await page.goto(`/docs/charts/${slug}/static`);
    await expect(page).toHaveURL(new RegExp(`/${slug}/static$`));
    await expect(page.locator("[data-component-preview]")).toHaveCount(6);

    const primary = preview(page, `ex-echarts-${slug}`);
    await primary.scrollIntoViewIfNeeded();
    const plot = primary.locator('[role="img"][tabindex="0"]');
    await expect(plot.locator("canvas").first()).toBeVisible();
    await expect(plot).toHaveAccessibleName(/.+/);
    const live = primary.locator('[aria-live="polite"]');
    await plot.press("Home");
    await expect(live).toHaveText(/.+/);
    const first = await live.innerText();
    await plot.press("End");
    await expect(live).not.toHaveText(first);
    await expect(live).toHaveText(/.+/);
    await plot.press("Escape");
    await expect(live).toBeEmpty();

    // Consumers can mount a chart directly against the edges of a narrow card.
    const card = primary.locator("[data-hui-chart]");
    await card.evaluate((element) => Object.assign(element.style, { padding: "0", width: "233px" }));
    await expect
      .poll(() =>
        plot
          .locator("canvas")
          .first()
          .evaluate((canvas) => canvas.clientWidth),
      )
      .toBe(233);
    await plot.press("Home");
    await expect(live).toHaveText(first);
    await expect(plot).toBeFocused();
    await expect
      .poll(() =>
        card.evaluate((element) =>
          Math.max(element.scrollWidth - element.clientWidth, element.scrollHeight - element.clientHeight),
        ),
      )
      .toBeLessThanOrEqual(1);

    const loading = preview(page, `ex-loading-state-echarts-${slug}`);
    await loading.scrollIntoViewIfNeeded();
    await expect(loading.getByRole("status")).toHaveText("Loading");
    await expect(loading.locator('[role="img"][tabindex="0"]')).toHaveCount(0);

    await page.goto(`/docs/charts/${slug}/blocks`);
    await expect(page.locator("[data-component-preview]")).toHaveCount(3);
    await expect(page.locator("[data-component-preview] canvas").first()).toBeVisible();
  });
}

test("the portable latency example keeps the same P95 when a reader changes the bin width", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/docs/charts/histogram/blocks");
  const block = preview(page, "b-latency-echarts-histogram");
  await expect(block.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: /^Documentation framework:/ }).click();
  await page.getByRole("menuitemradio", { name: "HTML", exact: true }).click();
  const demo = block.locator('[data-framework-preview="html"]');
  const plot = demo.getByRole("img", { name: /Histogram of 84 observations/ });
  await expect(plot).toHaveAccessibleName(/in 19 bins/);
  await demo.getByRole("button", { name: "100 ms" }).click();
  await expect(plot).toHaveAccessibleName(/in 5 bins/);
  await expect(demo).toContainText("318 ms");
  await expect(demo.getByRole("button", { name: "25 ms" })).toHaveAttribute("aria-pressed", "false");
  await block.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(block.locator("pre").first()).toContainText('type="histogram"');
});

test("the map distinguishes missing states and supports a second geography on the same page", async ({ page }) => {
  await page.goto("/docs/charts/choropleth-map/static");
  const missing = preview(page, "ex-missing-echarts-choropleth-map");
  await missing.scrollIntoViewIfNeeded();
  await expect(missing.locator("canvas").first()).toBeVisible();
  await missing.getByRole("img", { name: /17 of 51 regions/ }).press("Home");
  await expect(missing.locator('[aria-live="polite"]')).toContainText("Unreported");
  const custom = preview(page, "ex-districts-echarts-choropleth-map");
  await custom.scrollIntoViewIfNeeded();
  await expect(custom.getByRole("img", { name: /5 of 5 regions/ })).toBeVisible();
});

test("a mobile schedule shows the duration, milestone, and public package import", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/docs/charts/gantt-chart/static");
  const schedule = preview(page, "ex-echarts-gantt-chart");
  const plot = schedule.getByRole("img", { name: /Schedule of 7 tasks/ });
  await expect(plot.locator("canvas").first()).toBeVisible();
  await plot.press("Home");
  await expect(schedule.locator('[aria-live="polite"]')).toContainText("5 days");
  await plot.press("End");
  await expect(schedule.locator('[aria-live="polite"]')).toContainText("Launch");
  expect(
    await schedule.locator("[data-align]").evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  await schedule.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(schedule.locator("pre").first()).toContainText("honestui/charts");
});

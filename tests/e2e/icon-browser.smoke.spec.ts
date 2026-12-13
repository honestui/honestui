import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("searches every icon category and ranks exact names first", async ({
  page,
}) => {
  await page.goto("/docs/icons");

  const search = page.getByRole("searchbox", { name: "Search icons by name" });
  const library = page.getByRole("complementary", { name: "Library" });
  await expect(
    page.getByRole("link", { name: "Honest UI docs home" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Documentation", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(search).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Funnel" }),
  ).toBeVisible();

  await search.fill("arrow right");
  await expect(
    library.getByRole("status", { name: /\d+ icons match “arrow right”/ }),
  ).toBeVisible();

  const firstResult = library
    .getByRole("list", { name: "Icon results" })
    .getByRole("button")
    .first();
  await expect(firstResult).toHaveAttribute("title", "ArrowRight");

  await firstResult.click();
  await expect(firstResult).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Code", exact: true }).click();
  const detail = page.getByRole("dialog", { name: "Arrow Right" });
  await expect(detail).toContainText(
    'import { ArrowRight } from "honestui/icons";',
  );
  await expect(
    detail.getByRole("button", { name: "ArrowRightFilled" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/q=arrow\+right.*icon=ArrowRight/);

  await page.getByRole("button", { name: "Close", exact: true }).click();
  await library
    .getByRole("list", { name: "Icon results" })
    .getByRole("button", { name: "Arrow Right, Doodle", exact: true })
    .click();
  await expect(page.getByRole("combobox", { name: "Icon style" })).toHaveText(
    /Doodle/,
  );
});

test("switches between the six new styles and exports each drawing", async ({
  page,
}) => {
  await page.goto("/docs/icons?icon=Funnel");
  const style = page.getByRole("combobox", { name: "Icon style" });
  const paths = new Set<string>();
  for (const name of [
    "Duotone",
    "Sharp",
    "Pixel",
    "Broken",
    "Bubble",
    "Stencil",
  ]) {
    await style.click();
    await page.getByRole("option", { name, exact: true }).click();
    await expect(style).toHaveText(name);
    await expect(page).toHaveURL(new RegExp(`icon=Funnel${name}`));
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export SVG" }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(
      `funnel_${name.toLowerCase()}.svg`,
    );
    const svg = await readFile(await download.path(), "utf8");
    const geometry = [...svg.matchAll(/<path[^>]* d="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(geometry.length).toBeGreaterThan(0);
    paths.add(geometry.join(" "));

    // A path-only comparison misses lost opacity, transforms and stroke settings.
    const preview = page.getByRole("img", { name: "Funnel preview" });
    const matches = await preview.evaluate(async (element, downloaded) => {
      const render = async (markup: string) => {
        const image = new Image();
        image.src = `data:image/svg+xml,${encodeURIComponent(markup)}`;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 64;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0, 64, 64);
        const pixels = context.getImageData(0, 0, 64, 64).data;
        if (!pixels.some((value) => value > 0)) throw new Error("Empty icon");
        return canvas.toDataURL();
      };
      const source = new XMLSerializer().serializeToString(element);
      return (await render(source)) === (await render(downloaded));
    }, svg);
    expect(matches, `${name} export should match its preview`).toBe(true);
  }
  expect(paths.size).toBe(6);
});

test("generated doodles draw one stroke in the preview and export", async ({ page }) => {
  await page.goto("/docs/icons?icon=BotMessageSquareDoodle");
  const paths = page.getByRole("img", { name: /Bot Message Square preview/i }).locator("path");
  await expect(paths).toHaveCount(1);
  await expect(paths).toHaveAttribute("d", /Q/);

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("bot-message-square_doodle.svg");
  const svg = await readFile(await download.path(), "utf8");
  expect(svg.match(/<path\b/g)).toHaveLength(1);
});

test("Bird Doodle keeps a round eye and a smoothly curved wing", async ({ page }) => {
  await page.goto("/docs/icons?icon=BirdDoodle");
  const drawing = page.getByRole("img", { name: "Bird preview" }).locator("path");
  await expect(drawing).toHaveCount(1);
  const turns = await drawing.evaluate((element) => {
    const contours = element.getAttribute("d")!.split("M").slice(1);
    const wing = document.createElementNS("http://www.w3.org/2000/svg", "path");
    wing.setAttribute("d", `M${contours.at(-1)}`);
    const points = Array.from({ length: 17 }, (_, i) =>
      wing.getPointAtLength((i * wing.getTotalLength()) / 16),
    );
    // The outer wing is one convex arc. A change in turn direction is a bump.
    return points.slice(1, -1).map((b, i) => {
      const a = points[i], c = points[i + 2];
      return (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    });
  });
  expect(Math.min(...turns)).toBeLessThan(-0.01);
  expect(Math.max(...turns)).toBeLessThan(0.01);
  await expect(drawing).toHaveAttribute("d", /^M[\d. ]+h0M/);
});

test("offers all ten styles for line, doodle and multi-category icons", async ({
  page,
}) => {
  for (const icon of ["Activity", "InfoDoodle", "HomeRounded"]) {
    await page.goto(`/docs/icons?icon=${icon}`);
    const style = page.getByRole("combobox", { name: "Icon style" });
    await style.click();
    const options = page.getByRole("option");
    await expect(options).toHaveCount(10);
    await page.getByRole("option", { name: "Pixel", exact: true }).click();
    await expect(style).toHaveText("Pixel");
    await expect(
      page.getByRole("button", { name: "Export SVG" }),
    ).toBeEnabled();
    await expect(
      page
        .getByRole("img", { name: /preview$/i })
        .first()
        .locator("path")
        .first(),
    ).toHaveAttribute("d", /^M/);
  }
});

test("restores the search, style, and selection from the URL", async ({
  page,
}) => {
  await page.goto("/docs/icons?q=home&style=rounded&icon=HomeRounded");

  await expect(page.getByRole("searchbox")).toHaveValue("home");
  await expect(
    page.getByRole("status", {
      name: /\d+ icons match “home” in Rounded style/,
    }),
  ).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Icon style" })).toHaveText(
    /Rounded/,
  );
});

test("previews edits, undoes changes, and exports an SVG at the chosen size", async ({
  page,
}) => {
  await page.goto("/docs/icons");

  const preview = page.getByRole("img", { name: "Funnel preview" });
  const transform = preview.locator("g[transform]");
  const flip = page.getByRole("button", { name: "Horizontal", exact: true });

  await flip.click();
  await expect(transform).toHaveAttribute("transform", /scale\(-1 1\)/);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(transform).toHaveAttribute("transform", /scale\(1 1\)/);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(transform).toHaveAttribute("transform", /scale\(-1 1\)/);

  await page.getByRole("combobox", { name: "Export size" }).click();
  await page.getByRole("option", { name: "64px" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export SVG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("funnel.svg");
  const svg = await readFile(await download.path(), "utf8");
  expect(svg).toContain('width="64" height="64"');
  expect(svg).toContain("scale(-1 1)");
});

test("offers a collection-wide search when a category has no match", async ({
  page,
}) => {
  await page.goto("/docs/icons?category=zodiac&q=arrow");

  await expect(
    page.getByText("No Zodiac icons match this search."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Search all icons" }).click();

  await expect(page).toHaveURL(/\/docs\/icons\?q=arrow$/);
  await expect(
    page
      .getByRole("list", { name: "Icon results" })
      .getByRole("button")
      .first(),
  ).toBeVisible();
});

test("redirects old category pages to the collection's filter", async ({
  page,
}) => {
  await page.goto("/docs/icons/categories/arrows");
  await expect(page).toHaveURL(/\/docs\/icons\?category=arrows/);
  await expect(
    page.getByRole("combobox", { name: "Filter by category" }),
  ).toHaveText(/Arrows/);

  await page.goto("/docs/icons/logos/categories/ai");
  await expect(page).toHaveURL(/\/docs\/icons\/logos\?category=ai/);
});

test("opens logos in the same studio and shows their code", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/docs/icons/logos?q=vercel");

  const firstResult = page
    .getByRole("list", { name: "Icon results" })
    .getByRole("button")
    .first();
  await firstResult.click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Vercel" }),
  ).toBeVisible();
  await expect(page.getByRole("slider", { name: "Stroke width" })).toHaveCount(
    0,
  );

  await page.getByRole("button", { name: "Code", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Vercel" });
  await expect(dialog).toContainText("honestui/logos");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("keeps the written guides reachable beside the collection routes", async ({
  request,
}) => {
  for (const path of [
    "/docs/icons/usage",
    "/docs/icons/installation",
    "/docs/icons.md",
  ]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});

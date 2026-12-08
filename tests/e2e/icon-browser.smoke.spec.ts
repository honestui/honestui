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
    .getByRole("button")
    .nth(1)
    .click();
  await expect(page.getByRole("combobox", { name: "Icon style" })).toHaveText(
    /Doodle/,
  );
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

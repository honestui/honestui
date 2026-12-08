import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { SAAS_BLOCKS, SAAS_CATEGORIES } from "../../lib/saas/catalog";

/** A preview holds one block, so it has no page heading of its own. */
const PAGE_RULES = ["page-has-heading-one", "landmark-one-main", "region"];

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.emulateMedia({ reducedMotion: "reduce" });
}

test("saas docs list every block", async ({ page }) => {
  await page.goto("/docs/saas");
  for (const block of SAAS_BLOCKS) {
    await expect(page.getByRole("link", { name: block.title }).first()).toBeAttached();
  }
});

for (const category of SAAS_CATEGORIES) {
  test(`the ${category.slug} page shows each of its blocks`, async ({ page }) => {
    await page.goto(`/docs/saas/${category.slug}`);
    for (const block of SAAS_BLOCKS.filter((item) => item.category === category.slug)) {
      await expect(page.locator(`iframe[title="${block.title}, desktop preview"]`)).toBeAttached();
    }
  });
}

test("the registry serves a saas block on its own", async ({ request }) => {
  const response = await request.get("/r/billing-change-plan.json");
  expect(response.ok()).toBeTruthy();
  const item = await response.json();
  expect(item.files[0].target).toBe("components/saas/billing-change-plan.tsx");
  expect(item.files[0].content).not.toContain("@/registry/");
});

test("the three-pane shell keeps its dividers flush when details collapse", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.goto("/examples/saas/shell-three-pane");

  const listDivider = page.getByRole("separator", { name: "Resize the document list" });
  const detailsDivider = page.getByRole("separator", { name: "Resize the details" });
  const showDetails = page.getByRole("button", { name: "Show details" });
  const hideDetails = page.getByRole("button", { name: "Hide details" });
  const details = page.locator('[data-slot="resizable-panel"]').last();

  await expect(listDivider).toHaveCSS("width", "0px");
  await expect(detailsDivider).toHaveCSS("width", "0px");
  await hideDetails.click();
  await expect(showDetails).toHaveAttribute("aria-expanded", "false");
  await expect(detailsDivider).toHaveCSS("width", "0px");
  await expect(details).toHaveCSS("width", "0px");
  await expect(details).toHaveCSS("visibility", "hidden");

  await detailsDivider.focus();
  await page.keyboard.press("Enter");
  await expect(hideDetails).toHaveAttribute("aria-expanded", "true");
  await expect(details).toBeVisible();
});

for (const block of SAAS_BLOCKS) {
  test(`${block.name} is accessible and reflows`, async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);
      await page.setViewportSize({ width: 1280, height: 820 });
      await page.goto(`/examples/saas/${block.name}`);
      const results = await new AxeBuilder({ page }).disableRules(PAGE_RULES).analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    }

    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto(`/examples/saas/${block.name}`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

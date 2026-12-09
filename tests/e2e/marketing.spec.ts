import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { MARKETING_BLOCKS, RECTO_SECTIONS } from "../../lib/marketing/catalog";

/** A preview holds one section, so it has no page heading or main of its own. */
const PAGE_RULES = ["page-has-heading-one", "landmark-one-main", "region"];

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.emulateMedia({ reducedMotion: "reduce" });
}

test("marketing docs list every block", async ({ page }) => {
  await page.goto("/docs/marketing");
  for (const block of MARKETING_BLOCKS) {
    await expect(page.getByRole("link", { name: block.title }).first()).toBeAttached();
  }
});

test("a block preview changes size and state", async ({ page }) => {
  await page.goto("/docs/marketing/contact");
  await expect(page.locator('iframe[title="Split contact form, desktop preview"]')).toBeVisible();

  await page
    .getByRole("group", { name: "Split contact form preview size" })
    .getByRole("button", { name: "Mobile" })
    .click();
  const frame = page.locator('iframe[title="Split contact form, mobile preview"]');
  await expect(frame).toHaveCSS("width", "390px");

  await page
    .getByRole("group", { name: "Split contact form state" })
    .getByRole("button", { name: "Sent" })
    .click();
  await expect(frame).toHaveAttribute("src", /contact-split-form--success$/);
});

test("the registry serves a block with its foundation", async ({ request }) => {
  const response = await request.get("/r/hero-centered-product.json");
  expect(response.ok()).toBeTruthy();
  const item = await response.json();
  expect(item.files.map((file: { target: string }) => file.target)).toContain(
    "components/marketing/hero-centered-product.tsx",
  );
  expect(item.registryDependencies.join(" ")).toContain("marketing-foundation");
  expect(item.files[0].content).not.toContain("@/registry/");
});

for (const block of MARKETING_BLOCKS) {
  test(`${block.name} is accessible and reflows`, async ({ page }) => {
    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/examples/blocks/${block.name}`);
      const results = await new AxeBuilder({ page }).disableRules(PAGE_RULES).analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    }

    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/examples/blocks/${block.name}`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("the product menu opens, closes with Escape, and returns focus", async ({ page }) => {
  await page.goto("/examples/blocks/navigation-product");
  const trigger = page.getByRole("button", { name: "Product" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("the mobile menu keeps focus and follows links on the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/examples/recto");

  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.getByRole("link", { name: "Pricing" }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.getByRole("heading", { name: "Pay for the people who write." })).toBeInViewport();
});

test("the billing period changes with the arrow keys", async ({ page }) => {
  await page.goto("/examples/blocks/pricing-three-plans");
  const yearly = page.getByRole("radio", { name: /Yearly/ });
  await expect(yearly).toBeChecked();
  await expect(page.getByText("$12", { exact: true }).first()).toBeVisible();
  await yearly.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio", { name: "Monthly" })).toBeChecked();
  await expect(page.getByText("$15", { exact: true }).first()).toBeVisible();
});

test("the usage estimate adds its tiers and hands over past the last one", async ({ page }) => {
  await page.goto("/examples/blocks/pricing-usage");
  const field = page.getByRole("textbox", { name: "Events each month" });
  await field.fill("2,500,000");
  await expect(page.getByText("$755.00").first()).toBeVisible();
  await field.fill("90,000,000");
  await expect(page.getByText("$755.00")).toHaveCount(0);
});

test("questions open with the keyboard", async ({ page }) => {
  await page.goto("/examples/blocks/faq-centered");
  const data = page.getByRole("tab", { name: /Data/ });
  await data.click();
  await expect(data).toHaveAttribute("aria-selected", "true");
  // The first question of each topic starts open, so use one that starts closed.
  const question = page.getByRole("button", { name: "Can we leave with everything?" });
  await expect(question).toHaveAttribute("aria-expanded", "false");
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "true");
});

test("customer stories follow the arrow keys", async ({ page }) => {
  await page.goto("/examples/blocks/testimonials-customer-stories");
  const tabs = page.getByRole("tab");
  await tabs.first().click();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toBeFocused();
});

test("a contact form explains errors and confirms a sent message", async ({ page }) => {
  await page.goto("/examples/blocks/contact-split-form");
  await page.getByRole("button", { name: "Send message" }).click();
  const name = page.getByRole("textbox", { name: "Name" });
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");

  await name.fill("Mara Ito");
  await page.getByRole("textbox", { name: "Work email" }).fill("mara@example.com");
  await page.getByRole("combobox", { name: "What is it about?" }).selectOption({ index: 1 });
  await page.getByRole("textbox", { name: "Message" }).fill("The export stops at page two.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status").getByRole("heading")).toBeFocused();
});

test("the landing page is accessible and lists its blocks", async ({ page }) => {
  await setTheme(page, "light");
  await page.goto("/examples/recto");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);

  await page.getByRole("button", { name: "View sections" }).click();
  for (const section of RECTO_SECTIONS) {
    await expect(page.locator(`a[href="/examples/blocks/${section.name}"]`)).toBeVisible();
  }
});

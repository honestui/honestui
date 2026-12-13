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
    await page.evaluate(() => document.fonts.ready);
    for (const size of [100, 125]) {
      await page.evaluate((scale) => {
        document.documentElement.style.setProperty("font-size", `${scale}%`, "important");
      }, size);
      await expect.poll(() => page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ), { message: `${block.name} at ${size}% text size` }).toBeLessThanOrEqual(0);
    }
  });
}

test("invoice totals and the selected month are scoped to the displayed year", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/examples/saas/billing-invoices");
  await expect(page.getByText("To pay", { exact: true })).toBeVisible();
  const months = page.getByRole("toolbar", { name: "Invoices by month, 2026" });
  await months.getByRole("button", { name: /December/ }).press("Home");
  await expect(months.getByRole("button", { name: /January/ })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: /2025/ }).click();
  await expect(page.getByText("To pay", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Choose a month to review its invoice.")).toBeVisible();
  await page.getByRole("tab", { name: /2026/ }).click();
  await expect(months.getByRole("button", { name: /December/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("To pay", { exact: true })).toBeVisible();
});

test("the share dialog selects the link for manual copy if clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Blocked")) } });
  });
  await page.goto("/examples/saas/share-dialog");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Copy link" }).click();
  const link = dialog.getByRole("textbox", { name: "Copy this link manually" });
  await expect(link).toBeFocused();
  expect(await link.evaluate((el: HTMLInputElement) => el.selectionStart === 0 && el.selectionEnd === el.value.length && el.value.length > 0)).toBe(true);
  await expect(dialog.getByRole("button", { name: "Copied" })).toHaveCount(0);
});

test("profile edits made while saving remain available for the next save", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/examples/saas/settings-profile");
  const field = page.getByRole("textbox", { name: /^Name/ });
  await field.fill("Mara Ito");
  await page.getByRole("button", { name: /^Save\b/ }).click();
  await field.fill("Mara Ellis");
  await expect(page.getByRole("button", { name: "Discard" })).toBeEnabled();
  await expect(field).toHaveValue("Mara Ellis");
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(field).toHaveValue("Mara Ito");
});

test("team members expose a selectable address when browser copy fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Blocked")) } });
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/examples/saas/team-members");
  await page.getByRole("button", { name: /^More for/ }).first().click();
  await page.getByRole("menuitem", { name: "Copy email" }).click();
  const address = page.getByRole("textbox", { name: "Email address to copy" });
  await expect(address).toHaveValue(/@/);
  await address.click();
  expect(await address.evaluate((el: HTMLInputElement) => el.selectionStart === 0 && el.selectionEnd === el.value.length)).toBe(true);
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(address).toBeHidden();
});

test("workspace setup keeps the submitted settings and offers a real next step", async ({ page }) => {
  await page.goto("/examples/saas/onboarding-workspace-setup");
  const name = page.getByRole("textbox", { name: "Workspace name" });
  await name.fill("Highland Studio");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await expect(page.getByRole("link", { name: "Invite your team" })).toHaveAttribute("href", "/examples/saas/team-members");
  await page.getByRole("button", { name: "Change settings" }).click();
  await expect(name).toHaveValue("Highland Studio");
});

test("phone users can browse the entire document timeline and return to today", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/saas/data-documents-table");
  const controls = page.getByRole("group", { name: "Browse due dates" });
  const earlier = controls.getByRole("button", { name: "Earlier dates" });
  const later = controls.getByRole("button", { name: "Later dates" });
  const timeline = page.locator('[data-slot="due-dates"]');
  const position = () => timeline.evaluate((el) => el.scrollLeft);
  await expect(earlier).toBeEnabled();
  await expect(later).toBeEnabled();
  const today = await position();
  for (let i = 0; i < 10 && await earlier.isEnabled(); i++) await earlier.click();
  await expect(earlier).toBeDisabled();
  await expect.poll(position).toBe(0);
  for (let i = 0; i < 10 && await later.isEnabled(); i++) await later.click();
  await expect(later).toBeDisabled();
  await expect.poll(position).toBeGreaterThan(today);
  await controls.getByRole("button", { name: "Today" }).click();
  await expect.poll(position).toBe(today);
});

test("usage and alert sliders support the full keyboard range on a phone", async ({ page }) => {
  await setTheme(page, "light");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/saas/dashboard-usage-limits");
  const day = page.getByRole("slider", { name: /by day/ });
  const alert = page.getByRole("slider", { name: "Alert threshold" });
  for (const slider of [day, alert]) {
    await slider.press("Home");
    await expect(slider).toHaveAttribute("aria-valuenow", (await slider.getAttribute("aria-valuemin"))!);
    await slider.press("End");
    await expect(slider).toHaveAttribute("aria-valuenow", (await slider.getAttribute("aria-valuemax"))!);
    await expect(slider).toHaveAttribute("aria-valuetext", /\d/);
  }
});

test("a phone can select a SaaS block and copy manually when the clipboard is unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
  await page.goto("/docs/saas");
  await page.getByRole("searchbox", { name: "Search blocks" }).fill("shell-sidebar");
  await page.getByRole("button", { name: "Select Sidebar shell" }).click();
  await page.getByRole("button", { name: "Copy CLI" }).click();
  await expect(page.getByText("Copy the selected command manually.")).toBeVisible();
  const field = page.getByLabel("Install command");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("npx honestui@latest add shell-sidebar");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("sign-up validates duplicate approvers and opens the new workspace", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/saas/auth-sign-in");
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.waitForURL(/auth-sign-up-steps$/);
  const reveal = page.getByRole("button", { name: "Show password" });
  await expect(async () => {
    if (await reveal.isVisible()) await reveal.click();
    await expect(page.getByRole("button", { name: "Hide password" })).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 8000 });
  await page.getByRole("button", { name: "Hide password" }).click();
  await page.getByLabel("Full name").fill("Zoe Rivers");
  await page.getByLabel("Work email").fill("zoe@example.com");
  await page.getByLabel("Password", { exact: true }).fill("example-passphrase");
  const next = page.getByRole("button", { name: "Continue" });
  await next.click();
  await page.getByLabel("Workspace name").fill("Zoe Studio");
  await expect(page.getByText(/zoe-studio.recto.app is free/)).toBeVisible();
  await next.click();
  await page.getByLabel("Approver email 1", { exact: true }).fill("review@example.com");
  const second = page.getByLabel("Approver email 2", { exact: true });
  await second.fill("Review@example.com");
  await page.getByRole("button", { name: /and finish/ }).click();
  await expect(second).toBeFocused();
  await second.clear();
  await page.getByRole("button", { name: /and finish/ }).click();
  await expect(page.getByRole("heading", { name: "Zoe Studio is ready" })).toBeFocused();
  await page.getByRole("link", { name: "Open Zoe Studio" }).click();
  await expect(page).toHaveURL(/\/examples\/saas\/shell-sidebar$/);
});

test("inbox review shows the document and returns to the inbox without a callback", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/examples/saas/notifications-panel");
  const review = page.getByRole("button", { name: "Review", exact: true }).first();
  await review.click();
  await page.getByRole("button", { name: "Back to inbox" }).click();
  await expect(review).toBeVisible();
});

test("verification can return to sign-in and shared documents link to the team", async ({ page }) => {
  await setTheme(page, "light");
  await page.goto("/examples/saas/auth-verify-code");
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await expect(page).toHaveURL(/auth-sign-in$/);
  await page.goto("/examples/saas/share-dialog");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Team", exact: true }).click();
  await expect(page).toHaveURL(/team-members$/);
});

test("invoice CSV reflects the search, unpaid filter and selected year", async ({ page }) => {
  await setTheme(page, "light");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/saas/billing-invoices");
  const find = page.getByRole("searchbox", { name: "Find invoices" });
  const download = page.getByRole("button", { name: "Export CSV" });
  await page.getByRole("button", { name: /Unpaid 1/ }).click();
  await expect(page.getByText(/1 of 12 invoices · \$242.40 total/)).toBeVisible();
  const file = page.waitForEvent("download");
  await download.click();
  const csv = await file;
  expect(csv.suggestedFilename()).toBe("invoices-2026.csv");
  const chunks = [];
  for await (const chunk of await csv.createReadStream()) chunks.push(chunk);
  const lines = Buffer.concat(chunks).toString("utf8").trim().split(/\r?\n/);
  expect(lines).toHaveLength(2);
  expect(lines[1]).toContain('"December 2026","failed",202.00,40.40,242.40');
  await find.fill("January");
  await expect(download).toBeDisabled();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(find).toBeFocused();
  await find.fill("INV-2026-0011");
  await expect(page.getByText(/1 of 12 invoices ·/)).toBeVisible();
  await page.getByRole("tab", { name: /2025/ }).click();
  await expect(find).toHaveValue("");
  await expect(page.getByText("10 of 10 invoices")).toBeVisible();
});

test("approval board filters a new draft, previews a move, cancels and undoes", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/saas/data-approval-board");
  await page.getByRole("button", { name: "New document" }).click();
  const name = page.getByRole("textbox", { name: "Document name" });
  await name.fill("Autumn wholesale terms");
  await name.press("Enter");
  const card = page.locator("[data-card]").filter({ hasText: "Autumn wholesale terms" });
  await expect(card).toBeFocused();
  const draft = page.locator('[data-column="Draft"] [data-card]').filter({ hasText: "Autumn" });
  await card.press("Space");
  await card.press("ArrowRight");
  await expect(draft).toHaveCount(0);
  await card.press("Escape");
  await expect(draft).toBeFocused();
  await card.press("Shift+ArrowRight");
  await expect(draft).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  const search = page.getByRole("searchbox", { name: "Search board" });
  await search.fill("wholesale autumn");
  await expect(draft).toBeVisible();
  await expect(page.getByText("1 matching document")).toBeVisible();
  await search.fill("missing autumn");
  await expect(page.getByText("0 matching documents")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("role naming validates conflicts, supports cancel and keeps permission changes undoable", async ({ page }) => {
  await setTheme(page, "light");
  await page.goto("/examples/saas/team-roles");
  await page.getByRole("button", { name: "Duplicate to customize" }).click();
  const name = page.getByRole("textbox", { name: "Role name" });
  await expect(name).toBeFocused();
  await name.fill("  approver ");
  await expect(page.getByRole("button", { name: "Save name" })).toBeDisabled();
  await name.press("Escape");
  await expect(page.getByRole("heading", { name: "Approver copy" })).toBeVisible();
  await page.getByRole("button", { name: "Rename" }).click();
  await name.fill("Regional manager");
  await name.press("Enter");
  const permission = page.getByRole("switch", { name: /Regional manager/ }).first();
  const previous = await permission.isChecked();
  await permission.click();
  await expect(permission).toBeChecked({ checked: !previous });
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(permission).toBeChecked({ checked: previous });
});

test("first run accepts the valid part of a mixed batch and sends a draft once", async ({ page }) => {
  await setTheme(page, "light");
  await page.goto("/examples/saas/onboarding-first-run");
  const file = { name: "Brief.pdf", mimeType: "application/pdf", buffer: Buffer.from("brief") };
  await page.locator('input[type="file"]').setInputFiles([file, { ...file, name: "Empty.pdf", buffer: Buffer.alloc(0) }]);
  await expect(page.getByRole("alert").filter({ hasText: "Empty.pdf is empty" })).toBeVisible();
  const send = page.getByRole("button", { name: "Send Brief for approval" });
  await send.click();
  await expect(send).toHaveCount(0);
  await expect(page.getByText(/Sent Brief for approval/)).toHaveCount(1);
});

test("the documents pane behind the inbox can scroll from the keyboard at larger text sizes", async ({ page }) => {
  await setTheme(page, "light");
  await page.setViewportSize({ width: 768, height: 700 });
  await page.goto("/examples/saas/notifications-panel");
  await page.addStyleTag({ content: "html{font-size:125%!important}" });
  await page.getByRole("button", { name: "Review", exact: true }).first().waitFor();
  await page.keyboard.press("Escape");
  const pane = page.getByRole("region", { name: "Documents", exact: true });
  await pane.focus();
  await expect(pane).toBeFocused();
  await pane.press("PageDown");
  await expect.poll(() => pane.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
});

test("enlarged mobile permissions keep both labels and the switch thumb inside their bounds", async ({ page }) => {
  await setTheme(page, "light");
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/examples/saas/team-roles");
  await page.addStyleTag({ content: "html{font-size:125%!important}" });
  await page.getByRole("button", { name: "Duplicate to customize" }).click();
  await page.getByRole("textbox", { name: "Role name" }).press("Escape");
  const control = page.getByRole("switch").first();
  const row = page.getByRole("row").filter({ has: control }).first();
  await expect(row.getByRole("rowheader")).toBeVisible();
  expect(await row.getByRole("rowheader").evaluate((el) => el.clientWidth)).toBeGreaterThan(220);
  for (const checked of [true, false]) {
    await expect(control).toBeChecked({ checked });
    await expect.poll(() => control.evaluate((el) => {
      const track = el.getBoundingClientRect();
      const knob = el.querySelector('[data-slot="switch-thumb"]')!.getBoundingClientRect();
      return knob.left >= track.left && knob.right <= track.right && knob.top >= track.top && knob.bottom <= track.bottom;
    })).toBe(true);
    if (checked) await control.click();
  }
});

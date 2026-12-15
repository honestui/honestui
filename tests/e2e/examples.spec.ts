import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("examples gallery links to every example", async ({ page }) => {
  await page.goto("/docs/examples");

  await expect(page.getByRole("heading", { name: "Examples", level: 1 })).toBeVisible();
  await expect(page.locator('[data-slot="card"]')).toHaveCount(11);
  for (const [name, path] of [
    ["Software Landing Page", "/examples/recto"],
    ["Analytics Dashboard", "/examples/analytics-dashboard"],
    ["Coding Agent Session", "/examples/coding-agent-session"],
    ["Workspace Settings", "/examples/workspace-settings"],
    ["Data Import", "/examples/data-import"],
    ["Inventory and Orders", "/examples/inventory-orders"],
    ["Project Board", "/examples/project-board"],
    ["Voice Assistant", "/examples/voice-assistant"],
    ["Agent Observability", "/examples/agent-observability"],
    ["Creative Studio", "/examples/creative-studio"],
    ["Signup and Onboarding", "/examples/signup-onboarding"],
  ]) {
    await expect(page.getByRole("link", { name: `Preview ${name}` })).toHaveAttribute("href", path);
  }
});

for (const path of ["/examples/crm-customer-list", "/examples/ai-assistant-workspace"]) {
  test(`${path} redirects to the gallery`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/docs\/examples$/);
  });
}

test("examples card uses a preview image for the active theme", async ({ page }) => {
  for (const [theme, image] of [
    ["light", /workspace-settings\.png/],
    ["dark", /workspace-settings-dark\.png/],
  ] as const) {
    await page.goto("/docs/examples");
    await page.evaluate((next) => localStorage.setItem("theme", next), theme);
    await page.reload();
    await expect(page.locator('img[alt^="Workspace settings"]:visible')).toHaveAttribute("src", image);
  }
});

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

test("coding agent gallery card opens a session that waits for an answer", async ({ page }) => {
  await page.goto("/docs/examples");
  await page.getByRole("link", { name: "Preview Coding Agent Session" }).click();

  await expect(page).toHaveURL(/\/examples\/coding-agent-session$/);
  await expect(page.getByRole("heading", { name: "Fix the one-cent discount drift" })).toBeVisible();
  await expect(page.getByText("Needs your answer")).toBeVisible();
  await expect(page.getByRole("button", { name: "Create pull request" })).toBeDisabled();
});

test("coding agent session writes the rule that was chosen", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/examples/coding-agent-session");
  // Colors are added in the browser, so they show that the page is interactive.
  await expect(page.locator(".prose-syntax-keyword").first()).toBeVisible();

  await page.getByRole("radio", { name: "The largest line" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Ready to review")).toBeVisible({ timeout: 30_000 });

  const workspace = page.getByRole("region", { name: "Workspace" });
  await expect(workspace).toContainText("amounts.indexOf(Math.max(...amounts))");
  await expect(workspace).toContainText("2 files changed");
  await page.getByRole("tab", { name: "Tests" }).click();
  await expect(workspace).toContainText("13 passed");

  await page.getByRole("button", { name: "Create pull request" }).click();
  await expect(page.getByText("Pull request #318 is open")).toBeVisible();

  // Restoring the checkpoint brings the question back.
  await page.getByRole("button", { name: /Restore/ }).click();
  await page.locator('[data-slot="checkpoint-confirm-restore"]').click();
  await expect(page.getByText("Needs your answer")).toBeVisible();
  await expect(page.getByRole("radio", { name: "The largest line" })).toBeVisible();
});

test("coding agent session can be stopped and continued", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/examples/coding-agent-session");
  // Colors are added in the browser, so they show that the page is interactive.
  await expect(page.locator(".prose-syntax-keyword").first()).toBeVisible();

  await page.getByRole("radio", { name: "The last line" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Rounding the shares as a group")).toBeVisible();
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText("Stopped. The changes so far are kept.")).toBeVisible();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Ready to review")).toBeVisible({ timeout: 30_000 });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
  await page.getByRole("button", { name: "Workspace" }).click();
  await expect(page.getByRole("tab", { name: "Changes" })).toBeVisible();
});

test("workspace settings review who a change affects before saving", async ({ page }) => {
  await page.goto("/examples/workspace-settings", { waitUntil: "networkidle" });

  await page.getByLabel("Role of Jun Takeda").click();
  await page.getByRole("option", { name: /^Viewer/ }).click();
  await page.getByRole("link", { name: "Roles" }).click();
  await page.getByRole("gridcell").and(page.locator('[data-matrix-pos="3:3"]')).click();
  await page.getByRole("link", { name: "Security" }).click();
  await page.getByRole("switch", { name: "Require two-factor authentication" }).click();
  await expect(page.getByText("3 unsaved changes")).toBeVisible();

  await page.getByRole("button", { name: "Review" }).click();
  const review = page.getByRole("dialog", { name: "Review 3 changes" });
  await expect(
    review.getByText("Jun Takeda can no longer create projects, share files outside the workspace, and invite people."),
  ).toBeVisible();
  // Jun is no longer an editor, so four of the five are affected.
  await expect(review.getByText("4 editors can delete projects.")).toBeVisible();
  await expect(
    review.getByText("Ines Caldeira, Mateus Viana, and Owen Strand must set up two-factor at their next sign-in."),
  ).toBeVisible();

  await review.getByRole("button", { name: "Save 3 changes" }).click();
  await page.getByRole("link", { name: "See in Activity" }).click();
  await expect(page.getByText("changed the role of")).toBeVisible();
  await expect(page.getByText("Require two-factor")).toBeVisible();
  await page.getByRole("link", { name: "Members" }).click();
  await expect(page.getByText("Setup required")).toHaveCount(3);
});

test("workspace settings undo a removal and refuse invitations they cannot send", async ({ page }) => {
  await page.goto("/examples/workspace-settings", { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "Actions for Kirsi Aalto" }).click();
  await page.getByRole("menuitem", { name: "Remove from workspace" }).click();
  await expect(page.getByText("12 of 15 seats")).toBeVisible();
  await page.getByRole("button", { name: /^Undo/ }).click();
  await expect(page.getByText("13 of 15 seats")).toBeVisible();
  await expect(page.locator("tbody tr").nth(8)).toContainText("Kirsi Aalto");

  await page.getByRole("button", { name: "Invite people" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite people" });
  const emails = dialog.getByLabel("Email addresses");
  await emails.fill("sam@elsewhere.example");
  await dialog.getByRole("button", { name: "Send invitation" }).click();
  await expect(dialog.getByText("elsewhere.example is not an allowed email domain.")).toBeVisible();
  await emails.fill("a@osier.example, b@osier.example, c@osier.example");
  await expect(dialog.getByText("Only 2 seats are open.")).toBeVisible();
  await emails.fill("a@osier.example, b@osier.example");
  await dialog.getByRole("button", { name: "Send 2 invitations" }).click();
  await expect(page.getByText("15 of 15 seats")).toBeVisible();
});

test("workspace settings find a setting and block invalid values", async ({ page }) => {
  await page.goto("/examples/workspace-settings", { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "Find a setting" }).first().click();
  await page.getByRole("combobox", { name: "Find a setting" }).fill("address");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#general\/address$/);
  const address = page.getByRole("textbox", { name: "Address" });
  await expect(address).toBeFocused();

  await address.fill("No Spaces");
  await expect(page.getByRole("button", { name: "Review" })).toBeDisabled();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(address).toHaveValue("osier");

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Members", level: 1 })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("data import matches, fixes, imports, retries, and undoes", async ({ page }) => {
  await page.goto("/examples/data-import", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Use sample" }).click();

  await expect(page.getByText("7 of 9 columns matched.")).toBeVisible();
  await page.getByRole("combobox", { name: /E-mail/ }).click();
  await page.getByRole("option", { name: "Don’t import" }).click();
  await expect(page.getByRole("button", { name: "Review 48 rows" })).toBeDisabled();
  await page.getByRole("combobox", { name: /E-mail/ }).click();
  await page.getByRole("option", { name: /^Email/ }).click();
  await page.getByRole("button", { name: "Review 48 rows" }).click();

  await expect(page.getByRole("heading", { name: "8 rows need a fix", level: 1 })).toBeVisible();
  const row = page.getByRole("complementary", { name: "Selected row" });
  await row.getByRole("button", { name: "Use in all 3 rows" }).click();
  await expect(page.getByRole("heading", { name: "5 rows need a fix", level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Apply 3 suggestions" }).click();
  await expect(page.getByRole("heading", { name: "2 rows need a fix", level: 1 })).toBeVisible();

  await row.getByRole("button", { name: "Next fix" }).click();
  await row.getByLabel("Email").fill("orders@redwood.example");
  await row.getByRole("button", { name: "Next fix" }).click();
  await row.getByRole("button", { name: "Skip this row" }).click();
  await expect(page.getByRole("heading", { name: "Ready to import", level: 1 })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Match columns", level: 1 })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Ready to import", level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Import 45 customers" }).click();
  await expect(page.getByRole("heading", { name: "43 of 45 imported", level: 1 })).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "45 customers imported", level: 1 })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("customers-october-left-out.csv");

  await page.getByRole("button", { name: "Undo import" }).click();
  await expect(page.getByRole("heading", { name: "Import undone", level: 1 })).toBeVisible();
});

test("data import reads files and pasted rows, and says why it can’t", async ({ page }) => {
  await page.goto("/examples/data-import", { waitUntil: "networkidle" });
  const input = page.locator("input[type=file]");

  await input.setInputFiles({ name: "empty.csv", mimeType: "text/csv", buffer: Buffer.from("Company,Email\n") });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("no rows under them");
  await input.setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("x") });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("photo.png");

  await input.setInputFiles({
    name: "ours.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("Organisation;Work email;Start date\nHarbour Tea;hi@harbourtea.example;01/13/2026\n"),
  });
  await expect(page.getByText("All 3 columns matched.")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Preview" })).toContainText("13 Jan 2026");
  await page.getByRole("button", { name: "Close this import" }).click();

  await page.evaluate(() => {
    const data = new DataTransfer();
    data.setData("text/plain", "Company\tEmail\nPasted Co\thi@pasted.example");
    window.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data }));
  });
  await expect(page.getByText("All 2 columns matched.")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("inventory and orders fill, pack, ship, and take back", async ({ page }) => {
  await page.goto("/examples/inventory-orders", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { name: "Hana Sorli", level: 2 })).toBeVisible();
  await page.getByRole("button", { name: "Fill this first" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Theo Abara’s order waits until Fri, Dec 4, 3 days late.")).toBeVisible();
  await dialog.getByRole("button", { name: "Fill first" }).click();
  await expect(page.getByRole("link", { name: /Theo Abara/ })).toContainText("2 tumblers short");
  await page.getByRole("button", { name: /^Undo/ }).click();
  await expect(page.getByRole("link", { name: /Hana Sorli/ })).toContainText("2 tumblers short");

  await page.getByRole("button", { name: "Send what’s here" }).click();
  await expect(page.getByRole("link", { name: /2041-B/ })).toContainText("2 tumblers short");
  await page.getByRole("checkbox", { name: /Tumbler/ }).click();
  await expect(page.getByRole("button", { name: "Mark packed" })).toBeDisabled();
  await page.getByRole("checkbox", { name: /Teapot/ }).click();
  await page.getByRole("button", { name: "Mark packed" }).click();
  await page.getByRole("button", { name: "Ship order" }).click();
  await expect(page.getByText("SM 4410 2041")).toBeVisible();

  await page.getByRole("button", { name: /^Pick all/ }).click();
  for (const item of await dialog.getByRole("checkbox").all()) await item.click();
  await dialog.getByRole("button", { name: "Pack 10 orders" }).click();
  await expect(page.getByRole("heading", { name: "Packed 12" })).toBeVisible();
});

test("inventory and orders check in a delivery and correct a count", async ({ page }) => {
  await page.goto("/examples/inventory-orders#incoming/316", { waitUntil: "networkidle" });

  await expect(page.getByText("Osei Kitchen’s order is ready to pack.")).toBeVisible();
  const bowls = page.getByLabel("Ramen bowls that arrived");
  await bowls.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("5");
  await expect(page.getByText("13 missing")).toBeVisible();
  await expect(page.getByText("Osei Kitchen’s order is ready to pack.")).toBeHidden();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("18");
  await page.getByRole("button", { name: "Check in 30 pieces" }).click();
  await expect(page.getByText("18 of 18")).toBeVisible();

  await page.goto("/examples/inventory-orders#stock/tumbler");
  await page.getByRole("button", { name: "Change count" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("20");
  await expect(dialog.getByText("Hana Sorli’s order is ready to pack.")).toBeVisible();
  await dialog.getByRole("button", { name: "Save count" }).click();
  await expect(page.getByText("Free to sell")).toBeVisible();

  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox").fill("vase, indigo");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#stock\/vase$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Stock", exact: true }).last().click();
  await expect(page.getByRole("heading", { name: "Stock", level: 1 })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("project board moves cards by pointer and keyboard", async ({ page }) => {
  await page.goto("/examples/project-board");
  const inColumn = (name: string, title: string) =>
    page.getByRole("region", { name }).getByRole("link", { name: new RegExp(title) });
  await expect(inColumn("In review", "Poster")).toBeVisible();

  const card = (await page.locator('[data-card="NG-7"]').boundingBox())!;
  await page.mouse.move(card.x + 60, card.y + 60);
  await page.mouse.down();
  await page.mouse.move(card.x + 90, card.y + 80, { steps: 5 });
  await page.mouse.move(1180, 320, { steps: 15 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(inColumn("Done", "Poster")).toBeVisible();
  await expect(page.getByText("1 step left open. Opening invitation can go ahead").first()).toBeVisible();
  await expect(page).not.toHaveURL(/NG-7/);

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(inColumn("In review", "Poster")).toBeVisible();

  const paint = page.locator('[data-card="NG-14"]');
  await paint.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(inColumn("In progress", "Paint the rooms")).toBeFocused();
  await expect(page.getByText("In progress, 1 of 6.")).toBeAttached();
  await page.keyboard.press("Shift+ArrowDown");
  await expect(page.getByText("In progress, 2 of 6.")).toBeAttached();

  await page.getByRole("button", { name: "Add to To do" }).click();
  await page.keyboard.type("Order the window film");
  await page.keyboard.press("Enter");
  await expect(inColumn("To do", "Order the window film")).toBeVisible();

  await page.getByRole("button", { name: "Kofi Mensah" }).click();
  await expect(page.locator('[data-card="NG-7"]')).toHaveCount(0);
  await expect(page.locator('[data-card="NG-15"]')).toBeVisible();
});

test("project board edits a task and reschedules it on the timeline", async ({ page }) => {
  await page.goto("/examples/project-board#board/NG-7");
  const panel = page.getByRole("complementary", { name: "Poster" });
  await panel.getByRole("checkbox", { name: "Sign off" }).click();
  await expect(panel.getByText("5 of 5")).toBeVisible();
  await panel.getByRole("combobox", { name: "Stage" }).click();
  await page.getByRole("option", { name: "Done" }).click();
  await expect(page.getByText("Poster moved to Done. Opening invitation can go ahead").first()).toBeVisible();
  await panel.getByRole("textbox", { name: "Comment" }).fill("Signed off.");
  await panel.getByRole("button", { name: "Send" }).click();
  await expect(panel.getByText("Signed off.")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.locator('[data-card="NG-7"]')).toBeFocused();

  await page.getByRole("link", { name: "Timeline" }).click();
  const cases = page.locator('[data-card="NG-18"]');
  await cases.focus();
  for (let day = 0; day < 4; day++) await page.keyboard.press("Shift+ArrowRight");
  await expect(cases).toContainText("6 to 8 Dec");
  await expect(page.getByText("Place the objects would start too early").first()).toBeVisible();

  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox").fill("lighting");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#timeline\/NG-15$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Board", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Night Garden" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("voice assistant moves events, asks before sending, and undoes", async ({ page }) => {
  test.slow();
  await page.goto("/examples/voice-assistant");
  const talk = page.getByRole("button", { name: "Start talking" });
  const chips = page.getByRole("list", { name: "Things to say" });
  const say = async (phrase: string) => {
    await chips.getByRole("button", { name: phrase, exact: true }).click();
    await expect(talk).toBeVisible({ timeout: 20_000 });
  };

  await say("Text Marcus I’m running ten minutes late");
  await expect(page.getByText("To Marcus, not sent yet")).toBeVisible();
  await say("Make it fifteen");
  await expect(page.getByText("I’m running fifteen minutes late.")).toBeVisible();
  await say("Yes, send it");
  await expect(page.getByText("Sent to Marcus", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Type instead" }).click();
  const field = page.getByLabel("Say something by typing");
  await field.fill("move lunch to half past one");
  await page.keyboard.press("Enter");
  await expect(talk).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Close typing" }).click();
  await say("What about 1 o’clock?");
  await expect(page.getByRole("button", { name: /Lunch with Marcus 1:00/ })).toBeVisible();
  await say("Undo that");
  await expect(page.getByRole("button", { name: /Lunch with Marcus 12:30/ })).toBeVisible();

  await page.getByRole("button", { name: "Transcript" }).click();
  await expect(page.getByText("Lunch with Marcus moved from 12:30 to 1:00, undone")).toBeVisible();
});

test("voice assistant hears speech and can be cut off", async ({ page }) => {
  test.slow();
  await page.addInitScript(() => {
    class Recognition {
      onresult: ((event: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        window.setTimeout(() => {
          this.onresult?.({ results: [{ isFinal: true, 0: { transcript: "what does my day look like" } }] });
          window.setTimeout(() => this.onend?.(), 100);
        }, 200);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Recognition, webkitSpeechRecognition: Recognition });
    navigator.mediaDevices.getUserMedia = async () => new AudioContext().createMediaStreamDestination().stream;
  });
  await page.goto("/examples/voice-assistant");
  await page.getByRole("button", { name: "Start talking" }).click();
  await expect(page.getByText("Some browsers send the sound to their own servers")).toBeVisible();
  await page.getByRole("button", { name: "Use microphone" }).click();
  await expect(page.getByText("“what does my day look like”")).toBeVisible();
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Stop", exact: true }).click();
  await page.getByRole("button", { name: "Transcript" }).click();
  await expect(page.getByText("You cut in")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.getByRole("button", { name: /Dentist/ })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
    .toBe(0);
});

test("agent observability finds a failure, replays it, and compares versions", async ({ page }) => {
  await page.goto("/examples/agent-observability");
  const runs = page.getByRole("region", { name: "Runs" });
  await page.getByRole("button", { name: /^Refund was more than the order/ }).click();
  await expect(runs.getByRole("heading")).toHaveText("Refund was more than the order");
  await expect(runs.getByRole("listitem")).toHaveCount(28);

  // The plot steps through the same failed runs, and Enter opens one.
  await page.getByRole("application").focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#run\/r\d+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByText("1 of 28")).toBeVisible();

  const moment = page.getByRole("slider", { name: "Moment in the run" });
  await expect(moment).toHaveAttribute("aria-valuetext", /Check the amount$/);
  await moment.press("Home");
  await expect(moment).toHaveAttribute("aria-valuetext", /^0 ms, Read the request$/);
  await page.getByRole("button", { name: "Replay" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(moment).not.toHaveAttribute("aria-valuetext", /^0 ms/);
  await page.getByRole("button", { name: /Search the policy/ }).click();
  await expect(page.getByRole("complementary", { name: "Step" }).getByRole("heading", { level: 2 })).toHaveText(
    "Search the policy",
  );

  await page.getByRole("button", { name: "Compare with 41" }).click();
  await expect(page.getByRole("cell", { name: "Skipped: look up the order" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Version 42 left out 2 steps" })).toBeVisible();

  // The filter is still there on the way back.
  await page.getByRole("link", { name: "All runs" }).click();
  await expect(runs.getByRole("listitem")).toHaveCount(28);
});

test("agent observability brushes the day and rolls back with undo", async ({ page }) => {
  await page.goto("/examples/agent-observability");
  const field = page.getByRole("application");
  const box = (await field.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.6, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.68, box.y + 120, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: /^Refund was more than the order/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Payments took over 30 seconds/ })).toBeVisible();
  await page.getByRole("button", { name: /Show the whole day/ }).click();
  await expect(page.getByRole("button", { name: /^Refund was more than the order/ })).toBeVisible();

  await page.getByRole("button", { name: "Roll back to 41" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("The 28 blocked refunds were never paid.");
  await dialog.getByRole("button", { name: "Roll back", exact: true }).click();
  await expect(page.getByText("Version 41 is live")).toBeVisible();
  await page.getByRole("button", { name: /Undo/ }).click();
  await expect(page.getByText("Version 42 is live")).toBeVisible();
});

test("creative studio walks its row and opens a piece", async ({ page }) => {
  // The pieces jump to their places, so the test does not wait on 3D motion.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/examples/creative-studio");
  await expect(page.locator("canvas[data-state=ready]")).toBeVisible({ timeout: 20_000 });
  const front = page.locator('[data-place="home"] a');
  await expect(front).toHaveText("Tansy");
  await page.getByRole("button", { name: "Previous piece" }).click();
  await expect(front).toHaveText("Pumice");
  await page.getByRole("button", { name: "Next piece" }).click();
  await page.getByRole("button", { name: "Next piece" }).click();
  await expect(front).toHaveText("Night Ferry Press");

  // Dragging the floor walks the row too.
  await page.mouse.move(900, 600);
  await page.mouse.down();
  await page.mouse.move(580, 600, { steps: 8 });
  await page.mouse.up();
  await expect(front).toHaveText("Low Tide");

  await front.click();
  await expect(page).toHaveURL(/#project\/record$/);
  await expect(page.getByRole("heading", { level: 1, name: "Low Tide" })).toBeFocused();
  await page.getByRole("button", { name: "Slide out the record" }).click();
  await expect(page.getByRole("button", { name: "Put the record back" })).toBeVisible();
  await page.getByText("Stairwell", { exact: true }).first().click();
  await expect(page.getByRole("img", { name: "Low Tide, Stairwell: the printed artwork, flat" })).toBeVisible();
  const turn = page.getByRole("slider", { name: "Turn" });
  await turn.press("ArrowRight");
  await expect(turn).toHaveAttribute("aria-valuetext", "15 degrees");

  await page.getByRole("link", { name: /^Next/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Monte Lido" })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Low Tide" })).toBeFocused();
});

test("creative studio answers with its own dates and undoes a message", async ({ page }) => {
  await page.goto("/examples/creative-studio#contact");
  const contact = page.getByRole("region", { name: "Contact" });
  await expect(contact).toContainText("Tansy, Monte Lido, and Pumice took 9 to 16 weeks.");
  await contact.getByText("Records", { exact: true }).click();
  await contact.getByText("1 February", { exact: true }).click();
  await expect(contact).toContainText("Low Tide took 6 weeks. Yours would be ready around 15 March.");

  await contact.getByRole("button", { name: "Send" }).click();
  await expect(contact.getByText("Enter an email we can answer")).toBeVisible();
  await expect(contact.getByLabel("Email")).toBeFocused();
  await contact.getByLabel("Email").fill("ana@example.com");
  await contact.getByLabel("What it is, and who holds it").fill("A sleeve for two songs.");
  await contact.getByRole("button", { name: "Send" }).click();
  await expect(contact.getByText("Thank you.")).toBeVisible();
  await page.getByRole("button", { name: /Undo/ }).click();
  await expect(contact.getByLabel("What it is, and who holds it")).toHaveValue("A sleeve for two songs.");
});

test("creative studio shows pictures where 3D is not available", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : original.call(this, type as "2d", ...(rest as []));
    } as typeof original;
  });
  await page.goto("/examples/creative-studio");
  await expect(page.locator('img[src="/examples/creative-studio/tea.webp"]')).toBeVisible({ timeout: 20_000 });
});

test("signup opens the door and builds a page that can be booked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/examples/signup-onboarding#look");
  const main = page.getByRole("main");
  // A link cannot skip ahead.
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Open for bookings in four questions");
  await main.getByLabel("Email").fill("ana@gmial.com");
  await main.getByRole("button", { name: "ana@gmail.com" }).click();
  await expect(main.getByLabel("Email")).toHaveValue("ana@gmail.com");
  const password = main.getByRole("textbox", { name: "Password" });
  await password.fill("password123");
  await main.getByRole("button", { name: "Create account" }).click();
  await expect(main.getByText("On every list of common passwords")).toBeVisible();
  await expect(password).toBeFocused();
  await password.fill("a door left ajar");
  await main.getByRole("button", { name: "Create account" }).click();

  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Check your email");
  await expect(main.getByRole("textbox").first()).toBeFocused();
  await page.keyboard.type("111111");
  await expect(main.getByText("That is not the code we sent")).toBeVisible();
  await expect(main.getByRole("textbox").first()).toBeFocused();
  await page.keyboard.type("204816");

  await expect(main.getByRole("heading", { level: 1 })).toHaveText("What is it called?");
  await expect(main.getByLabel("Name", { exact: true })).toBeFocused();
  await page.keyboard.type("The Clay Room");
  await main.getByRole("radio", { name: "Ceramics" }).check();
  await main.getByRole("button", { name: "Continue" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toBeFocused();
  await main.getByRole("button", { name: "Continue" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("What can people book?");
  await main.getByRole("button", { name: "Add another" }).click();
  await main.getByRole("button", { name: "Continue" }).click();
  await expect(main.getByText("Give it a name")).toBeVisible();
  await expect(main.getByRole("textbox", { name: "Name" }).last()).toBeFocused();
  await main.getByRole("button", { name: "Remove this" }).click();
  await main.getByRole("button", { name: "Continue" }).click();

  await expect(main.getByText("Somebody has it.")).toBeVisible();
  await main.getByRole("button", { name: "the-clay-room-studio" }).click();
  await expect(main.getByText("Nobody has it")).toBeVisible();
  await main.getByRole("button", { name: "Open the page" }).click();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("The Clay Room is open");

  const booking = page.getByRole("region", { name: "The Clay Room, the booking page" });
  await booking.getByRole("button", { name: /Open wheel/ }).click();
  await booking.getByRole("button", { name: "Thursday 3 December" }).click();
  await booking.getByRole("button", { name: "13:00" }).click();
  await booking.getByRole("button", { name: "Book Thu at 13:00" }).click();
  await expect(booking.getByText("Open wheel, Thursday 3 December at 13:00")).toBeVisible();
  await expect(main.getByText("2 of 4 done")).toBeVisible();
  // It is still there after a reload.
  await page.reload();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("The Clay Room is open");
  await booking.getByRole("button", { name: "Cancel this booking" }).click();
  await expect(main.getByText("1 of 4 done")).toBeVisible();
});

test("onboarding hours are drawn, moved, and set by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const day = [{ from: 540, to: 1020 }];
    sessionStorage.setItem(
      "ajar-draft",
      JSON.stringify({
        reached: 5,
        email: "ana@example.com",
        name: "Chapel Piano",
        kind: "music",
        palette: "slate",
        week: [[], day, day, [], [], [], []],
        services: [{ id: "a", name: "Lesson", minutes: 60, price: 38 }],
      }),
    );
  });
  await page.goto("/examples/signup-onboarding#hours");
  const monday = page.locator('[data-day="Monday"]');
  await expect(monday).toContainText("Monday: Closed");
  const box = (await monday.boundingBox())!;
  const at = (hour: number) => box.x + (box.width * (hour - 6)) / 16;
  const drag = async (from: number, to: number) => {
    await page.mouse.move(from, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(to, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
  };
  await drag(at(8) + 2, at(12));
  await expect(monday).toContainText("Monday: 08:00 to 12:00");
  await drag(at(10), at(11));
  await expect(monday).toContainText("Monday: 09:00 to 13:00");
  await page.getByRole("slider", { name: "Monday closes" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(monday).toContainText("Monday: 09:00 to 13:30");
  await page.getByRole("button", { name: "Make weekdays like Monday" }).click();
  await expect(page.getByText("22 h 30 min a week, over 5 days")).toBeVisible();
  const booking = page.getByRole("region", { name: "Chapel Piano, the booking page" });
  await expect(booking).toContainText("Open until 13:30");
  await page.getByRole("checkbox", { name: "Open on Tuesday" }).click();
  await expect(booking).toContainText("Opens tomorrow at 09:00");
});

test("examples sidebar lists every example and follows the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/examples");
  const nav = page.getByRole("navigation", { name: "Documentation" });
  const current = nav.locator("[aria-current]");
  await expect(current).toHaveText("Overview");
  await nav.getByRole("link", { name: "Voice Assistant" }).click();
  await expect(page).toHaveURL(/#voice-assistant$/);
  await expect(page.locator("#voice-assistant")).toBeInViewport({ ratio: 0.9 });
  await expect(current).toHaveText("Voice Assistant");
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 99999);
  await expect(current).toHaveText("Signup and Onboarding");
  await nav.getByRole("link", { name: "Overview" }).click();
  await expect(current).toHaveText("Overview");
  await page.goto("/docs/examples#project-board");
  await page.reload();
  await expect(page.locator("#project-board")).toBeInViewport({ ratio: 0.9 });
  await expect(current).toHaveText("Project Board");
});

test("examples pages have no detectable WCAG A or AA violations", async ({ page }) => {
  for (const theme of ["light", "dark"] as const) {
    for (const path of [
      "/docs/examples",
      "/examples/analytics-dashboard",
      "/examples/coding-agent-session",
      "/examples/workspace-settings",
      "/examples/data-import",
      "/examples/inventory-orders",
      "/examples/project-board",
      "/examples/voice-assistant",
      "/examples/agent-observability",
      "/examples/creative-studio",
      "/examples/signup-onboarding",
    ]) {
      await page.goto(path);
      await page.evaluate(
        (activeTheme) => localStorage.setItem("theme", activeTheme),
        theme,
      );
      await page.reload();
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

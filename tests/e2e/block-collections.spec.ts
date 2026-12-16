import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ contextOptions: { reducedMotion: "reduce" } });

test("an installed hero can sample its public photo on another origin", async ({ request }) => {
  const item = await (await request.get("/r/hero-dither-reveal.json")).json();
  const src = item.files[0].content.match(/https:\/\/www\.honestui\.com\/marketing\/[\w-]+\.webp/)?.[0];
  expect(src).toBeTruthy();
  const photo = await request.get(new URL(src).pathname, { headers: { Origin: "https://example.org" } });
  expect(photo.ok()).toBe(true);
  expect(photo.headers()["content-type"]).toBe("image/webp");
  expect(photo.headers()["access-control-allow-origin"]).toBe("*");
});

test("the usage dashboard installs without treating quoted UI labels as packages", async ({ request }) => {
  const response = await request.get("/r/dashboard-usage-limits.json");
  expect(response.ok()).toBe(true);
  const item = await response.json();
  expect(item.dependencies).toContain("honestui");
  expect(item.dependencies).not.toContain("Compare plans");
  expect(item.registryDependencies).toContainEqual(expect.stringMatching(/\/saas-page\.json$/));
});

test("gallery browsing keeps the device, selection and keyboard return point", async ({ page }) => {
  await page.goto("/docs/marketing");
  const search = page.getByRole("searchbox", { name: "Search blocks" });
  await search.fill("hero");
  const opener = page.getByRole("button", { name: /Preview Centered hero/ });
  await opener.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Mobile", exact: true }).click();
  await dialog.getByRole("button", { name: "Next block" }).click();
  await expect(dialog.locator("iframe")).toHaveAttribute("title", /Split hero.*mobile preview/);
  await dialog.getByRole("button", { name: /Select Split hero/ }).click();
  await dialog.getByRole("button", { name: "Previous block" }).click();
  const frame = dialog.frameLocator("iframe");
  await frame.getByRole("button", { name: "Approve as Priya" }).click();
  await frame.getByRole("button", { name: "Undo approval" }).press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(search).toHaveValue("hero");
  await expect(page.getByRole("textbox", { name: "Install command", exact: true })).toHaveValue(
    "npx honestui@latest add hero-split-product",
  );
  await page.getByRole("button", { name: "List view" }).click();
  await expect(page.getByRole("button", { name: /Select Split hero/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("a selection follows the installer and preserves multiline code without clipboard access", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("config", JSON.stringify({ state: { componentInstaller: "pnpm" }, version: 0 }));
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/docs/saas");
  await page.getByRole("button", { name: "Select Overview dashboard", exact: true }).click();
  await page.getByRole("button", { name: "Select Sign in", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Install command" })).toHaveValue(
    "pnpm dlx honestui@latest add dashboard-overview auth-sign-in",
  );
  await page.getByRole("button", { name: /^Documentation framework:/ }).click();
  await page.getByRole("menuitemradio", { name: "HTML", exact: true }).click();
  const code = page.getByRole("textbox", { name: "Selected block code" });
  const markup =
    '<hui-catalog type="block/dashboard-overview"></hui-catalog>\n<hui-catalog type="block/auth-sign-in"></hui-catalog>';
  await expect(code).toHaveValue(markup);
  await page.locator("#all-blocks").getByRole("button", { name: "Copy code", exact: true }).click();
  await expect(page.getByText("Copy the selected code manually.")).toBeVisible();
  await expect(code).toBeFocused();
  expect(
    await code.evaluate((field: HTMLTextAreaElement) =>
      field.value.slice(field.selectionStart, field.selectionEnd),
    ),
  ).toBe(markup);
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(code).toHaveCount(0);
  await expect(page.getByRole("searchbox", { name: "Search blocks" })).toBeFocused();
});

test("the phone gallery can return from a linked workflow without leaving the block", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/docs/marketing");
  await page.getByRole("button", { name: /Preview Centered hero/ }).click();
  const dialog = page.getByRole("dialog");
  const frame = dialog.frameLocator("iframe");
  await expect(dialog.locator("iframe")).toHaveAttribute("title", /mobile preview/);
  await frame.getByRole("link", { name: "Start free" }).click();
  await expect(frame.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await dialog.getByRole("button", { name: /Return to Centered hero/ }).click();
  await expect(frame.getByRole("button", { name: "Approve as Priya" })).toBeVisible();
  await expect(page).toHaveURL(/\/docs\/marketing$/);
  expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test("the floating header follows its own page inside a fixed gallery viewport", async ({ page }) => {
  await page.goto("/docs/marketing");
  await page.getByRole("button", { name: "Preview Floating navigation" }).click();
  const dialog = page.getByRole("dialog");
  const preview = dialog.locator("iframe");
  const frame = preview.contentFrame();
  const nav = frame.getByRole("navigation", { name: "Main", exact: true });
  const product = nav.getByRole("link", { name: "Product" });
  await expect(product).toHaveAttribute("aria-current", "location");
  const bar = frame.locator('[data-slot="marketing-navigation"] > div > div').first();
  const width = await bar.evaluate((element) => element.getBoundingClientRect().width);
  for (const name of ["Customers", "Pricing", "Customers"]) {
    const link = nav.getByRole("link", { name, exact: true });
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect
      .poll(() => bar.evaluate((element) => element.getBoundingClientRect().width))
      .toBeLessThan(width);
  }
  await frame.locator("#top").evaluate((element) => element.ownerDocument.defaultView?.scrollTo(0, 0));
  await expect(product).toHaveAttribute("aria-current", "location");
  await expect(preview).toHaveCSS("height", "760px");
  await expect(page).toHaveURL(/\/docs\/marketing$/);
});

test("the phone menu closes and lands on the selected section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/examples/blocks/navigation-floating");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  const menu = page.getByRole("dialog");
  await menu.getByRole("link", { name: "Pricing", exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#pricing$/);
  await expect(page.locator("#pricing")).toBeInViewport();
  await expect(toggle).toBeInViewport();
});

test("sticky feature steps respond to keyboard jumps without growing the preview", async ({ page }) => {
  await page.goto("/docs/marketing/features#sticky-product-steps");
  const preview = page.locator('[data-block-preview="features-sticky-steps"] iframe');
  await preview.scrollIntoViewIfNeeded();
  const steps = preview.contentFrame().getByRole("group", { name: "Go to a step" });
  const last = steps.getByRole("button").last();
  await last.press("Enter");
  await expect(last).toHaveAttribute("aria-current", "step");
  const first = steps.getByRole("button").first();
  await first.press("Enter");
  await expect(first).toHaveAttribute("aria-current", "step");
  await expect(preview).toHaveCSS("height", "820px");
});

test("the approval matrix exports the completed decision and can start over", async ({ page }) => {
  await page.goto("/examples/blocks/features-live-matrix");
  await page.getByRole("button", { name: "Choose Ines Duarte" }).click();
  await page.getByRole("button", { name: "Approve as Ines" }).click();
  await page.getByRole("button", { name: "Approve as Priya" }).click();
  const exported = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PDF" }).click();
  const pdf = await readFile(await (await exported).path());
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  expect(pdf.subarray(-16).toString()).toContain("%%EOF");
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByRole("button", { name: "Approve as Priya" })).toBeVisible();
});

test("a preview connection requires a direction and can be disconnected", async ({ page }) => {
  await page.goto("/examples/blocks/integrations-directory");
  const start = page.getByRole("button", { name: "Preview connection" });
  await start.click();
  const dialog = page.getByRole("dialog");
  const boxes = dialog.getByRole("checkbox");
  const apply = dialog.getByRole("button", { name: "Apply preview" });
  for (const box of await boxes.all()) await box.click();
  await expect(apply).toBeDisabled();
  await boxes.first().click();
  await apply.click();
  await page.getByRole("button", { name: "Edit connection" }).click();
  await expect(boxes.first()).toBeChecked();
  await dialog.getByRole("button", { name: "Disconnect" }).click();
  await expect(start).toBeVisible();
});

test.describe("sample booking", () => {
  test.use({ timezoneId: "America/New_York", viewport: { width: 390, height: 840 } });

  test("choosing a day resets the time and the calendar respects daylight saving", async ({ page }) => {
    // The clocks move forward between Friday and the first offered Monday.
    await page.clock.setFixedTime(new Date("2026-03-06T14:00:00Z"));
    await page.goto("/examples/blocks/contact-demo-request");
    const dates = page.getByRole("group", { name: "Call date" }).getByRole("button");
    const times = page.getByRole("group", { name: "Start time" }).getByRole("radio");
    await times.nth(1).check();
    await dates.nth(1).click();
    await expect(times.nth(1)).not.toBeChecked();
    await dates.first().click();
    await times.first().check();
    await page.getByRole("button", { name: /Switch to 12/ }).click();
    await expect(times.first()).toBeChecked();
    await page.getByLabel("Name", { exact: true }).fill("Demo visitor");
    await page.getByLabel("Work email").fill("visitor@example.com");
    await page.getByRole("group", { name: "Team size" }).getByRole("radio").first().check();
    await page.getByRole("button", { name: /^Preview / }).click();
    const event = page.waitForEvent("download");
    await page.getByRole("link", { name: "Add to calendar" }).click();
    const calendar = await readFile(await (await event).path(), "utf8");
    expect(calendar).toContain("DTSTART:20260309T133000Z");
    expect(calendar).toContain("DTEND:20260309T140000Z");
    expect(calendar).toContain("SUMMARY:[Sample]");
    await page.getByRole("button", { name: "Send another" }).click();
    await expect(times.first()).not.toBeChecked();
  });
});

test("the studio menu and footer agree across a weekend and the daylight saving change", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-03-27T18:02:00Z"));
  await page.goto("/examples/blocks/navigation-editorial");
  const header = page.locator('[data-slot="marketing-navigation"]');
  await expect(header).toContainText("Back Monday at 09:00");
  await page.goto("/examples/blocks/footer-studio");
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Back Monday at 09:00");
  await page.clock.setFixedTime(new Date("2026-03-30T08:15:00Z"));
  await page.reload();
  await expect(footer.locator("time")).toHaveAttribute("datetime", "09:15");
  await expect(footer).toContainText("Open until 18:00");
});

test("incident details and the daily history share a keyboard selection", async ({ page }) => {
  await page.goto("/examples/blocks/footer-minimal");
  const history = page.getByRole("slider", { name: "Service history by day" });
  await history.press("Home");
  await expect(history).toHaveValue("0");
  await history.press("Escape");
  await expect(history).toHaveValue("89");
  await page.getByRole("button", { name: "2 incidents" }).click();
  const issue = page.getByRole("button", { name: /212 retried/ });
  await issue.click();
  await expect(issue).toHaveAttribute("aria-pressed", "true");
  await expect(history).toHaveAttribute("aria-valuetext", /212 retried/);
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(history).toBeFocused();
  await expect(history).toHaveValue("89");
});

test("the dashboard CSV adds up to the selected team’s total", async ({ page }) => {
  await page.goto("/examples/saas/dashboard-overview");
  await page.getByRole("combobox", { name: "Team", exact: true }).click();
  await page.getByRole("option", { name: "Legal", exact: true }).click();
  const exportFile = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export report as CSV" }).click();
  const csv = await readFile(await (await exportFile).path(), "utf8");
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  expect(header).toContain("Date,Requests,Decisions");
  const total = rows.reduce((value, row) => value + Number(row.split(",")[1]), 0);
  expect(total).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: /Requests sent/ })).toContainText(
    total.toLocaleString("en-US"),
  );
});

test("the sign-in setup demo rejects an incorrect code and offers the sample", async ({ page }) => {
  await page.goto("/examples/saas/settings-security");
  await page.getByRole("button", { name: "Set up two-step sign-in" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.locator("input").first().pressSequentially("112233");
  await expect(dialog.getByText("Use the six-digit demo code shown above.")).toBeVisible();
  await dialog.getByRole("button", { name: "Use demo code" }).click();
  await expect(dialog.getByRole("heading", { name: "Two-step sign-in is on" })).toBeVisible();
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("switch", { name: "Two-step sign-in" })).toBeChecked();
});

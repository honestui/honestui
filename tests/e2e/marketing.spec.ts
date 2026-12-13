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
  const preview = page.locator('iframe[title^="Split contact form,"]');
  const email = preview.contentFrame().getByRole("textbox", { name: /Work email/ });
  await expect(preview).toHaveCSS("width", "1280px");
  await email.fill("reader@example.com");
  await page.getByRole("group", { name: "Split contact form preview size" })
    .getByRole("button", { name: "Tablet" }).click();
  await expect(preview).toHaveCSS("width", "768px");
  await expect(email).toHaveValue("reader@example.com");

  await page
    .getByRole("group", { name: "Split contact form preview size" })
    .getByRole("button", { name: "Mobile" })
    .click();
  const frame = page.locator('iframe[title="Split contact form, mobile preview"]');
  await expect(frame).toHaveCSS("width", "390px");
  await expect(email).toHaveValue("reader@example.com");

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
  await expect(name).toBeDisabled();
  await expect(page.getByRole("status").getByRole("heading")).toBeFocused();
  await page.getByRole("button", { name: "Send another" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveValue("");
  await expect(page.getByRole("combobox", { name: "What is it about?" })).toHaveValue("");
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

test("manual copying selects only the requested command or address", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Blocked")) } });
  });
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/examples/blocks/hero-install-command");
  const copy = page.getByRole("button", { name: /^Copy / }).first();
  const command = (await copy.getAttribute("aria-label"))!.replace(/^Copy /, "");
  await copy.click();
  await expect(page.getByText("Clipboard unavailable. Copy the selected command manually.")).toBeVisible();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(command);
  await page.goto("/examples/blocks/footer-studio");
  await page.getByRole("button", { name: "Copy address" }).click();
  await expect(page.getByText("Copy the selected address manually.")).toBeVisible();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toContain("@");
});

test("feature rotation pauses for keyboard readers and can be resumed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/examples/blocks/features-autoplay-tabs");
  const pause = page.getByRole("button", { name: "Pause the features" });
  const play = page.getByRole("button", { name: "Play the features" });
  await pause.click();
  await expect(play).toBeVisible();
  await play.click();
  await expect(pause).toBeVisible();
  await page.getByRole("tab").first().focus();
  await expect(play).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab").nth(1)).toHaveAttribute("aria-selected", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(play).toBeHidden();
  await expect(pause).toBeHidden();
});

test("pricing keeps the estimate, recommendation and seat count in sync", async ({ page }) => {
  await page.goto("/examples/blocks/pricing-three-plans");
  const size = page.getByRole("textbox", { name: "Team size" });
  const quote = page.locator('[data-slot="plan-estimate"]');
  await expect(quote).toContainText("$1,152 a year for 8 people");
  await expect(quote).toContainText("You save $288 a year");
  const names = page.locator('[data-slot="plan-name"]');
  await expect(names).toHaveCount(3);
  const positions = await names.evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
  expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(2);
  await size.fill("49");
  await expect(quote).toContainText("Team");
  await size.press("ArrowUp");
  await expect(quote).toContainText("Company");
  await expect(quote).toContainText("$12,000 a year for 50 people");
  await page.getByRole("radio", { name: "Monthly" }).check();
  await expect(quote).toContainText("$1,250 a month");
  await size.fill("9999");
  await expect(size).toHaveValue("500");
  await size.fill("1");
  await expect(quote).toContainText("Solo");
  await expect(quote).not.toContainText("Save");
});

test("usage presets, exact volumes and keyboard steps agree across tier boundaries", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/examples/blocks/pricing-usage");
  const input = page.getByRole("textbox", { name: "Events each month" });
  const slider = page.getByRole("slider");
  await input.fill("0");
  await input.blur();
  await expect(input).toHaveValue("0");
  await expect(page.locator("output")).toHaveText("$20.00");
  const million = page.getByRole("button", { name: "1,000,000 events", exact: true });
  await million.click();
  await expect(million).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("output")).toHaveText("$380.00");
  await slider.press("ArrowLeft");
  await expect(input).toHaveValue("990,000");
  await slider.press("ArrowRight");
  await expect(input).toHaveValue("1,000,000");
  await slider.press("ArrowRight");
  await expect(input).toHaveValue("1,100,000");
  await expect(page.locator("output")).toHaveText("$405.00");
});

test("the install terminal can pause, finish and replay without clipping code", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/examples/blocks/hero-install-command");
  await page.getByRole("button", { name: "Pause" }).click();
  const terminal = page.locator("pre").last();
  const paused = await terminal.innerText();
  await page.waitForTimeout(450);
  expect(await terminal.innerText()).toBe(paused);
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("button", { name: "Replay" })).toBeVisible({ timeout: 15000 });
  expect(await terminal.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("directory search reaches the matching panel and returns focus after clearing", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/examples/blocks/integrations-directory");
  const search = page.getByRole("searchbox", { name: "Search integrations" });
  await search.fill("Slack");
  await search.press("Enter");
  await expect(page.getByRole("region", { name: "Slack", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toBeFocused();
  await search.fill("No such product");
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
});

test("long unanswered questions wrap and clearing brings focus back to search", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/examples/blocks/faq-split");
  const search = page.getByRole("searchbox", { name: "Search the questions" });
  await search.fill("unknown".repeat(32));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toBeFocused();
});

for (const dir of ["rtl", "ltr"]) {
  test(`project gallery supports keyboard navigation and both edges in ${dir}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/examples/blocks/showcase-drag-gallery");
    const rail = page.getByRole("list", { name: "Projects" });
    await rail.evaluate((node, dir) => { node.closest("section")!.dir = dir; }, dir);
    const links = rail.getByRole("link");
    const prev = page.getByRole("button", { name: "Previous project" });
    const next = page.getByRole("button", { name: "Next project" });
    await next.click();
    await expect(prev).toBeEnabled();
    await links.first().focus();
    await links.first().press(dir === "rtl" ? "ArrowLeft" : "ArrowRight");
    await expect(links.nth(1)).toBeFocused();
    await links.nth(1).press("End");
    await expect(links.last()).toBeFocused();
    await expect(next).toBeDisabled();
    await links.last().press("Home");
    await expect(links.first()).toBeFocused();
    await expect(prev).toBeDisabled();
  });
}

test("build an install command across categories without losing filtered selections", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/marketing");
  const search = page.getByRole("searchbox", { name: "Search blocks" });
  const categories = page.getByRole("combobox", { name: "Block category" });
  await categories.selectOption("navigation");
  await search.fill("navigation product");
  await page.getByRole("button", { name: "Select Product navigation" }).press("Space");
  await categories.selectOption("heroes");
  await page.getByRole("button", { name: "Show all blocks" }).click();
  await expect(search).toBeFocused();
  await search.fill("hero-centered-product");
  await page.getByRole("button", { name: /Select Centered hero/ }).click();
  const command = "npx honestui@latest add navigation-product hero-centered-product";
  await expect(page.getByLabel("Install command")).toHaveValue(command);
  await page.getByRole("button", { name: "Copy CLI" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(command);
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByLabel("Install command")).toHaveCount(0);
  await expect(search).toBeFocused();
});

test("the phone range chart supports both axes and resets when the period changes", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/blocks/stats-range-chart");
  const slider = page.getByRole("slider");
  await slider.press("Home");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await slider.press("ArrowUp");
  await expect(slider).toHaveAttribute("aria-valuenow", "1");
  await slider.press("ArrowDown");
  await expect(slider).toHaveAttribute("aria-valuenow", "0");
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "29");
  await page.getByText("12 months", { exact: true }).click();
  await expect(slider).toHaveAttribute("aria-valuemax", "11");
  await expect(slider).toHaveAttribute("aria-valuenow", "11");
  await page.getByRole("button", { name: /Lowest/ }).click();
  await expect(page.getByRole("button", { name: /Lowest/ })).toHaveAttribute("aria-pressed", "true");
});

test("each hero scene and story tab fits a 320px viewport", async ({ page }) => {
  await setTheme(page, "light");
  await page.setViewportSize({ width: 320, height: 800 });
  for (const slug of ["hero-scene-switch", "testimonials-customer-stories"]) {
    await page.goto("/examples/blocks/" + slug);
    const list = page.getByRole("tablist");
    const tabs = list.getByRole("tab");
    await expect(tabs).toHaveCount(3);
    for (const tab of await tabs.all()) {
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
      expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  }
});

test("expanding project panels keep titles and actions inside every strip", async ({ page }) => {
  await setTheme(page, "dark");
  await page.goto("/examples/blocks/showcase-expanding-panels");
  const triggers = page.locator("h3 button[aria-controls]");
  await expect(triggers).toHaveCount(5);
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    for (const trigger of await triggers.all()) {
      await trigger.press("Enter");
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      const panel = page.locator(`[id="${await trigger.getAttribute("aria-controls")}"]`);
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("link")).toBeVisible();
      await expect(panel.locator("p").first()).toHaveText((await trigger.innerText()).trim());
      expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      const truncated = await page.locator('h3 button[aria-expanded="false"] span').evaluateAll(
        (items) => items.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map((el) => el.textContent),
      );
      expect(truncated).toEqual([]);
    }
  }
});

test("project timeline keeps the playhead, stage and handoff counts in sync", async ({ page }) => {
  await setTheme(page, "dark");
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/examples/blocks/process-timeline-scrub");
  await page.addStyleTag({ content: "html{font-size:125%!important}" });
  const slider = page.getByRole("slider", { name: "Project week" });
  await expect(slider).toHaveAttribute("aria-valuetext", "Week 5 of 22, Name & identity");
  await expect(page.getByText("2 of 3 ready")).toBeVisible();
  await page.getByRole("button", { name: "Next stage" }).click();
  await expect(slider).toHaveValue("6");
  await slider.press("PageUp");
  await expect(slider).toHaveValue("2");
  await slider.press("End");
  await expect(page.getByRole("button", { name: "Next stage" })).toBeDisabled();
  await expect(page.getByText("3 of 3 ready")).toBeVisible();
  await page.evaluate(() => document.documentElement.dir = "rtl");
  await slider.press("Home");
  await expect(page.getByRole("button", { name: "Previous stage" })).toBeDisabled();
  await expect(page.getByText("1 of 2 ready")).toBeVisible();
  expect(await slider.evaluate((el) => {
    const knob = el.parentElement!.lastElementChild!.getBoundingClientRect();
    return knob.x > el.getBoundingClientRect().right - 24;
  })).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("motion controls stop both logo tracks and follow live motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/examples/blocks/logos-marquee");
  const tracks = page.locator(".animate-marquee");
  await page.getByRole("button", { name: "Pause logo animation" }).press("Enter");
  const states = () => tracks.evaluateAll((els) => Array.from(new Set(els.map((el) => getComputedStyle(el).animationPlayState))));
  await expect.poll(states).toEqual(["paused"]);
  await page.getByRole("button", { name: "Play logo animation" }).press("Space");
  await expect.poll(states).toEqual(["running"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(tracks.first()).toBeHidden();
  await expect(page.getByRole("button", { name: "Pause logo animation" })).toHaveCount(0);
  await page.goto("/examples/blocks/logos-quiet-row");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Pause customer updates" }).click();
  await expect(page.getByRole("button", { name: "Play customer updates" })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Play customer updates" })).toHaveCount(0);
});

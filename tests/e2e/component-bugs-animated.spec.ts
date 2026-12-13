import { expect, test, type Page } from "@playwright/test";

async function preview(page: Page, path: string, name: string) {
  // Not "load": remote demo photos can hold that event back.
  await page.goto(path, { waitUntil: "domcontentloaded" });
  const locator = page.locator(`[data-component-preview="${name}"]`);
  await locator.scrollIntoViewIfNeeded();
  await expect(locator.locator("*").first()).toBeAttached();
  return locator;
}

test("BouncyAccordion keeps closed panels out of the tab order", async ({ page }) => {
  const root = await preview(page, "/docs/animated/bouncy-accordion", "bouncy-accordion-order");
  const trigger = root.getByRole("button", { name: "Delivery address" });
  const link = root.locator('a[href="#delivery-address"]');
  const panel = page.locator(`[id="${await trigger.getAttribute("aria-controls")}"]`);

  await expect(panel).toHaveAttribute("inert", "");
  await trigger.focus();
  await page.keyboard.press("Tab");
  await expect(link).not.toBeFocused();

  await trigger.click();
  await expect(panel).not.toHaveAttribute("inert", "");
  await trigger.focus();
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
});

test("Marquee fills a container wider than its items", async ({ page }) => {
  const root = await preview(page, "/docs/animated/marquee", "marquee-demo");
  const track = root.locator(".animate-marquee");
  await expect(track).toHaveCount(2);
  // The second track carries the extra copies.
  const marquee = track.first().locator("..");
  await marquee.evaluate((element) => {
    element.style.width = "3000px";
    element.style.flexShrink = "0";
  });
  await expect
    .poll(() => marquee.evaluate((element) => element.scrollWidth - (element.children[0] as HTMLElement).offsetWidth))
    .toBeGreaterThanOrEqual(3000);
});

test("Marquee pauses on hover and on keyboard focus, and shows the focused item", async ({ page }) => {
  const root = await preview(page, "/docs/animated/marquee", "marquee-demo");
  const track = root.locator(".animate-marquee").first();
  const state = () => track.evaluate((element) => getComputedStyle(element).animationPlayState);
  await page.mouse.move(0, 0);
  await expect.poll(state).toBe("running");
  await track.locator("..").hover();
  await expect.poll(state).toBe("paused");
  await page.mouse.move(0, 0);
  await expect.poll(state).toBe("running");

  await track.evaluate((element) => {
    const button = document.createElement("button");
    button.textContent = "Focus me";
    element.lastElementChild?.append(button);
  });
  const button = root.getByRole("button", { name: "Focus me" });
  await page.keyboard.press("Shift");
  await button.focus();
  await expect.poll(state).toBe("paused");
  const visible = await button.evaluate((element) => {
    const box = element.closest(".group")!.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    return rect.left >= box.left - 1 && rect.right <= box.right + 1;
  });
  expect(visible).toBe(true);
  await button.blur();
  await expect.poll(state).toBe("running");
});

test("TextScramble plays when the link around it gets keyboard focus", async ({ page }) => {
  const root = await preview(page, "/docs/animated/text-scramble", "text-scramble-demo");
  const link = root.getByRole("link", { name: "Deployments" });
  await root.getByRole("link", { name: "Overview" }).focus();
  await page.waitForTimeout(700);
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link.locator(".invisible").first()).toBeAttached({ timeout: 400 });
});

test("TextScramble stays still on focus with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const root = await preview(page, "/docs/animated/text-scramble", "text-scramble-demo");
  await root.getByRole("link", { name: "Overview" }).focus();
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  await expect(root.locator("a .invisible")).toHaveCount(0);
});

test("TextReveal keeps spaces when split by character", async ({ page }) => {
  const root = await preview(page, "/docs/animated/text-reveal", "text-reveal-modes");
  const line = root.locator("p").first();
  await expect(line).toHaveText("Welcome back");
  const gap = await line.evaluate((element) => {
    const letters = Array.from(element.querySelectorAll("span > span"));
    const [e, b] = [letters[6], letters[7]].map((letter) => letter.getBoundingClientRect());
    return b.left - e.right;
  });
  expect(gap).toBeGreaterThan(4);
});

test("SharedLayoutBg highlights the row with keyboard focus", async ({ page }) => {
  const root = await preview(page, "/docs/animated/shared-layout-bg", "shared-layout-bg-demo");
  const links = root.getByRole("link");
  const pill = ".bg-foreground\\/\\[0\\.05\\]";
  await page.keyboard.press("Shift");
  await links.first().focus();
  await expect(links.first().locator(pill)).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(links.nth(1).locator(pill)).toHaveCount(1);
  await links.nth(1).blur();
  await expect(root.locator(pill)).toHaveCount(0);
});

for (const width of [390, 1280]) {
  test(`shaders follow size and position classes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    let root = await preview(page, "/docs/shaders/light-rays", "light-rays-hero");
    const rays = root.locator(".hui-shader");
    await expect(rays).toHaveCSS("position", "absolute");
    await expect(rays).toHaveCSS("z-index", "auto");

    root = await preview(page, "/docs/shaders/fluid", "fluid-hero");
    await expect(root.locator(".hui-shader")).toHaveCSS("position", "absolute");

    root = await preview(page, "/docs/shaders/dither", "dither-poster");
    await expect(root.locator(".hui-shader")).toHaveCSS("height", "288px");
    await expect(root.locator(".hui-shader")).toHaveCSS("position", "relative");
  });
}

test("reduced motion exposes one manually scrollable marquee track", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const root = await preview(page, "/docs/animated/marquee", "marquee-demo");
  const marquee = root.locator("[data-hui-marquee]").first();
  await expect(marquee).toHaveCSS("overflow-x", "auto");
  await expect(marquee.locator("[data-marquee-copy]")).toBeHidden();
  await expect(marquee.locator(".animate-marquee").first()).toHaveCSS("animation-name", "none");
});

test("a cancelled hold cannot donate time to the next confirmation", async ({ page }) => {
  const root = await preview(page, "/docs/animated/hold-to-confirm", "hold-to-confirm-demo");
  const button = root.locator("button[data-state]").first();
  await expect(button).toHaveAttribute("data-state", "idle");
  await button.focus();
  await page.keyboard.down("Space");
  await expect(button).toHaveAttribute("data-state", "holding");
  await page.waitForTimeout(780);
  await page.keyboard.up("Space");
  await page.keyboard.down("Space");
  await page.waitForTimeout(720);
  await expect(button).toHaveAttribute("data-state", "holding");
  await page.keyboard.press("Escape");
  await page.keyboard.up("Space");
  await expect(button).toHaveAttribute("data-state", "idle");
  await page.keyboard.down("Enter");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.keyboard.up("Enter");
  await expect(button).toHaveAttribute("data-state", "idle");
  await expect(root).not.toContainText("in this demo");
  await page.keyboard.down("Enter");
  await expect(button).toHaveAttribute("data-state", "confirmed");
  await page.keyboard.up("Enter");
  await expect(root).toContainText("Deleted 1 time in this demo");
});

test("a reduced motion marquee exposes keyboard scrolling only while it overflows", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 750 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const root = await preview(page, "/docs/animated/marquee", "marquee-demo");
  const marquee = root.locator("[data-hui-marquee]").first();
  await expect(marquee).toHaveAttribute("tabindex", "0");
  await marquee.press("ArrowRight");
  await expect.poll(() => marquee.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(marquee).not.toHaveAttribute("tabindex", "0");
});

test("vertical animated tabs follow their axis and prevent opening disabled sections", async ({ page }) => {
  const root = await preview(page, "/docs/animated/animated-tabs", "animated-tabs-settings");
  const list = root.getByRole("tablist", { name: "Account settings" });
  await expect(list).toHaveAttribute("aria-orientation", "vertical");
  await expect(list).toHaveCSS("flex-direction", "column");
  await list.getByRole("tab", { name: "Profile" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(list.getByRole("tab", { name: "Security" })).toBeFocused();
  await page.keyboard.press("End");
  const billing = list.getByRole("tab", { name: "Billing" });
  await expect(billing).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(billing).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("ArrowUp");
  await expect(list.getByRole("tab", { name: "Alerts" })).toBeFocused();
});

test("the dock moves focus separately from activation and mirrors in RTL", async ({ page }) => {
  const root = await preview(page, "/docs/animated/dock", "dock-demo");
  const dock = root.getByRole("group", { name: "Workspace" });
  const home = dock.getByRole("button", { name: "Dashboard" });
  const search = dock.getByRole("button", { name: "Browse" });
  await home.press("ArrowRight");
  await expect(search).toBeFocused();
  await expect(home).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Enter");
  await expect(search).toHaveAttribute("aria-pressed", "true");
  await dock.evaluate((el) => el.setAttribute("dir", "rtl"));
  await page.keyboard.press("ArrowRight");
  await expect(home).toBeFocused();
  await page.keyboard.press("End");
  await expect(dock.getByRole("button", { name: "Preferences" })).toBeFocused();
});

test("card stack keeps the rear cards visible and moves in the reading direction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const root = await preview(page, "/docs/animated/card-stack", "card-stack-demo");
  const deck = root.locator("[aria-roledescription=carousel] > [tabindex='0']").first();
  const cards = deck.locator("[aria-roledescription=slide]");
  await expect(cards).toHaveCount(4);
  const tops = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  expect(tops[1]).toBeLessThan(tops[0] - 5);
  expect(tops[2]).toBeLessThan(tops[1] - 5);
  await deck.evaluate((el) => el.parentElement!.setAttribute("dir", "rtl"));
  await deck.press("ArrowLeft");
  await expect(cards.nth(1)).not.toHaveAttribute("inert", "");
  await expect(cards.nth(0)).toHaveAttribute("inert", "");
});

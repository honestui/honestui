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

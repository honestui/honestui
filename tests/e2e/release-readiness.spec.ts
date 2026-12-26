import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { wcagContrast } from "culori";

const analyticsPreferenceStorageKey = "honestui.analytics-enabled.v1";

function isAnalyticsRequest(url: string) {
  return (
    url.includes("/_vercel/insights/") ||
    url.includes("va.vercel-scripts.com") ||
    url.includes("collect.connorlove.com/api/")
  );
}

async function stubAnalyticsEndpoints(page: Page) {
  await page.route("**/_vercel/insights/**", async (route) => {
    await route.fulfill({
      body: "window.va = window.va || function () {};",
      contentType: "application/javascript",
      status: 200,
    });
  });
  await page.route("https://collect.connorlove.com/api/**", async (route) => {
    await route.fulfill({ body: "", status: 200 });
  });
  await page.route("https://va.vercel-scripts.com/**", async (route) => {
    await route.fulfill({
      body: "window.va = window.va || function () {};",
      contentType: "application/javascript",
      status: 200,
    });
  });
}

async function chooseCustomizerOption(
  page: Page,
  label: string,
  option: string,
) {
  const name = new RegExp(`^${option}(?:\\s|$)`);
  const group = page.getByRole("radiogroup", { name: label });
  const trigger = page.getByRole("combobox", { name: label });
  await expect(group.or(trigger)).toBeVisible();
  if (await group.isVisible()) {
    await group.getByRole("radio", { name }).click();
    await expect(group.getByRole("radio", { name })).toBeChecked();
    return;
  }
  await trigger.click();
  await page
    .getByRole("option", { name })
    .click();
  await expect(trigger).toContainText(option);
}

async function readCustomizedTheme(target: ReturnType<Page["locator"]>) {
  return target.evaluate((element) => {
    const scope = element.closest<HTMLElement>("[data-docs-theme-preview]");
    if (!scope) return null;

    const styles = getComputedStyle(scope);
    return {
      accent: scope.dataset.accentColor,
      effects: styles.getPropertyValue("--hui-shadow-feather").trim(),
      fontTitle: styles.getPropertyValue("--hui-font-title").trim(),
      gray: scope.dataset.grayColor,
      radius: styles.getPropertyValue("--hui-radius-1").trim(),
      spacing: styles.getPropertyValue("--hui-space-3").trim(),
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ key, resetMarker }) => {
    if (window.sessionStorage.getItem(resetMarker)) {
      return;
    }

    window.localStorage.removeItem(key);
    window.sessionStorage.setItem(resetMarker, "true");
  }, {
    key: analyticsPreferenceStorageKey,
    resetMarker: "honestui-e2e-analytics-reset",
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("aggregate analytics have no banner and can be disabled", async ({
  page,
}) => {
  const analyticsRequests: string[] = [];
  page.on("request", (request) => {
    if (isAnalyticsRequest(request.url())) {
      analyticsRequests.push(request.url());
    }
  });
  await stubAnalyticsEndpoints(page);

  await page.goto("/");
  await expect(
    page.getByRole("region", { name: "Optional analytics" }),
  ).toHaveCount(0);
  await expect
    .poll(() => analyticsRequests.length, { timeout: 5_000 })
    .toBeGreaterThan(0);

  await page.goto("/privacy");
  await expect(page.getByRole("status")).toHaveText(
    "Aggregate traffic analytics are enabled.",
  );
  await page.getByRole("button", { name: "Disable analytics" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Aggregate traffic analytics are disabled.",
  );
  await expect
    .poll(() =>
      page.evaluate(
        (key) => window.localStorage.getItem(key),
        analyticsPreferenceStorageKey,
      ),
    )
    .toBe("false");

  const requestCountBeforeReload = analyticsRequests.length;
  await page.reload();
  await page.waitForTimeout(250);
  expect(analyticsRequests).toHaveLength(requestCountBeforeReload);
});

test("browser privacy signals disable analytics automatically", async ({
  page,
}) => {
  const analyticsRequests: string[] = [];
  page.on("request", (request) => {
    if (isAnalyticsRequest(request.url())) {
      analyticsRequests.push(request.url());
    }
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "doNotTrack", {
      configurable: true,
      value: "1",
    });
  });
  await stubAnalyticsEndpoints(page);

  await page.goto("/privacy");
  await expect(page.getByRole("status")).toHaveText(
    "Analytics are disabled because your browser sends a privacy signal.",
  );
  await expect(
    page.getByRole("button", { name: "Enable analytics" }),
  ).toBeDisabled();
  await page.waitForTimeout(250);
  expect(analyticsRequests).toEqual([]);
});

test("home, docs, and comparisons reflow without page-level horizontal scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 320 });
  await page.goto("/");

  for (const path of [
    "/",
    "/about",
    "/contact",
    "/teams",
    "/developers",
    "/docs",
    "/docs/developers",
    "/compare",
  ]) {
    await page.goto(path);
    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.documentWidth).toBeLessThanOrEqual(
      dimensions.viewportWidth,
    );
  }
});

test("docs header external links are single interactive elements", async ({
  page,
}) => {
  await page.goto("/docs");

  await expect(page.locator("a button, button a")).toHaveCount(0);
  await expect(
    page.getByRole("link", {
      name: /Honest UI on GitHub.*opens in a new tab/,
    }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("link", {
      name: /Connor Love’s website.*opens in a new tab/,
    }),
  ).toHaveCount(1);
});

test("the docs sidebar marks the current component", async ({
  page,
}) => {
  await page.goto("/docs/components/alert-dialog");

  const alertDialogLink = page.getByRole("link", {
    exact: true,
    name: "Alert Dialog",
  });

  await expect(alertDialogLink).toBeVisible();
  await expect(alertDialogLink).toBeInViewport();
  await expect(alertDialogLink).toHaveAttribute("aria-current", "page");
  await expect(
    page.locator('[data-slot="sidebar-content"] [aria-current="page"]'),
  ).toHaveCount(1);
});

test("copy page loads Markdown on demand and recovers from failure", async ({
  page,
}) => {
  let markdownRequests = 0;

  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          (
            window as typeof window & { __honestUiCopiedMarkdown?: string }
          ).__honestUiCopiedMarkdown = value;
        },
      },
    });
  });
  await page.route("**/docs/components/badge.md", async (route) => {
    markdownRequests += 1;

    if (markdownRequests === 1) {
      await route.fulfill({
        body: "Markdown is temporarily unavailable.",
        contentType: "text/plain",
        status: 503,
      });
      return;
    }

    await route.fulfill({
      body: "# Badge\n\nCopyable documentation.",
      contentType: "text/markdown",
      status: 200,
    });
  });

  await page.goto("/docs/components/badge");
  expect(markdownRequests).toBe(0);

  await page.getByRole("button", { name: "Copy Page" }).click();
  await expect(
    page.getByRole("button", { name: "Copy failed — retry" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    "The page could not be copied. Try again.",
  );
  expect(markdownRequests).toBe(1);

  await page.getByRole("button", { name: "Copy failed — retry" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(
    "Page copied to the clipboard.",
  );
  expect(markdownRequests).toBe(2);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (
            window as typeof window & { __honestUiCopiedMarkdown?: string }
          ).__honestUiCopiedMarkdown,
      ),
    )
    .toBe("# Badge\n\nCopyable documentation.");
});

test("public pages have no detectable WCAG A or AA violations", async ({
  page,
}) => {
  for (const path of [
    "/",
    "/about",
    "/contact",
    "/teams",
    "/developers",
    "/docs",
    "/docs/developers",
    "/privacy",
    "/compare",
    "/agent-readiness-check-this-path-does-not-exist",
  ]) {
    await page.goto(path);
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

    expect(results.violations, path).toEqual([]);
  }
});

test("landing sign-up preview buttons fill their layout columns", async ({
  page,
}) => {
  await page.goto("/");

  for (const [name, parentFraction] of [
    ["Continue with GitHub", 0.99],
    ["Create account", 1],
  ] as const) {
    const button = page.getByRole("button", { name, exact: true }).first();
    const widths = await button.evaluate((element) => ({
      button: element.clientWidth,
      parent: (() => {
        const parent = element.parentElement;
        if (!parent) return 0;
        const styles = getComputedStyle(parent);
        return (
          parent.clientWidth -
          Number.parseFloat(styles.paddingLeft) -
          Number.parseFloat(styles.paddingRight)
        );
      })(),
    }));

    expect(widths.button, name).toBeGreaterThanOrEqual(
      widths.parent * parentFraction,
    );
  }
});

test("the docs sidebar opens developer resources", async ({
  page,
}) => {
  await page.goto("/docs/contributing");

  const developerResources = page.getByRole("link", {
    name: "Developer Resources",
    exact: true,
  });
  await expect(developerResources).toBeVisible();
  await expect(developerResources).not.toHaveAttribute("aria-current", "page");
  await developerResources.click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Developer Resources" }),
  ).toBeVisible();
  await expect(developerResources).toHaveAttribute("aria-current", "page");
});

test("landing example tabs follow native keyboard behavior", async ({
  page,
}) => {
  await page.goto("/");

  const tabs = page.getByRole("tablist", { name: "Example app" });
  const calendar = tabs.getByRole("tab", { name: "Calendar" });
  const chat = tabs.getByRole("tab", { name: "AI Chat" });
  await expect(calendar).toHaveAttribute("aria-selected", "true");
  await calendar.focus();
  await calendar.press("ArrowRight");
  await expect(chat).toBeFocused();
  await chat.press("Enter");
  await expect(chat).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("link", { name: "Open live app: AI Chat" }),
  ).toHaveAttribute("href", "/examples/ai-chat");
});

test("landing header lifts on scroll and offers the hero action", async ({
  page,
}) => {
  await page.goto("/");

  const header = page.getByRole("banner");
  await expect(header).not.toHaveAttribute("data-lifted");
  await expect(header.getByRole("link", { name: "Get started" })).toHaveCount(0);
  await page.mouse.wheel(0, 1200);
  await expect(header).toHaveAttribute("data-lifted");
  await expect(header.getByRole("link", { name: "Get started" })).toBeVisible();
});

test("landing header thumb follows the pointer and the keyboard", async ({
  page,
}) => {
  await page.goto("/");

  const nav = page.getByRole("navigation", { name: "Main" });
  const charts = nav.getByRole("link", { name: "Charts" });
  const docs = nav.getByRole("link", { name: "Docs" });
  const at = () => nav.evaluate((node) => node.style.getPropertyValue("--at"));
  const left = (link: typeof charts) =>
    link.evaluate((node) => `${(node as HTMLElement).offsetLeft}px`);

  await expect(nav).not.toHaveAttribute("data-reached");
  await charts.hover();
  expect(await at()).toBe(await left(charts));
  await docs.focus();
  expect(await at()).toBe(await left(docs));
  await docs.blur();
  await expect(nav).not.toHaveAttribute("data-reached");
});

test("landing menu opens, closes with Escape, and returns focus", async ({
  page,
}) => {
  await page.setViewportSize({ height: 800, width: 390 });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Menu" });
  await expect(menu.getByRole("link", { name: "Charts" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("landing eases the wheel, and stays native under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const html = page.locator("html");
  await page.goto("/");
  await expect(html).toHaveClass(/\blenis\b/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(html).not.toHaveClass(/\blenis\b/);
  // A fade already under way may finish; nothing may start or keep going.
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 1500 })
    .toBe(0);
});

test("landing stays where it was after a reload", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const top of [0, 300]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
    await page.waitForTimeout(300);
    await page.reload();
    await page.waitForTimeout(2600);
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(top);
  }
});

test("landing scrollbar drags the page and jumps from its track", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  const rail = page.locator('[data-slot="page-scrollbar"]');
  const box = (await rail.boundingBox())!;
  const x = box.x + box.width / 2;
  const top = () => page.evaluate(() => window.scrollY);

  await page.mouse.move(x, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 220, { steps: 8 });
  await page.mouse.up();
  const dragged = await top();
  expect(dragged).toBeGreaterThan(600);

  await page.mouse.click(x, box.y + box.height - 4);
  await expect.poll(top).toBeGreaterThan(dragged + 1000);
});

test("landing dialog keeps the page still while it is open", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await page.getByRole("tab", { name: "Dialog" }).click();
  await page.getByRole("button", { name: "Open the dialog" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(20, 400);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test("landing carousel drags, loops, and never opens an app by accident", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(3200);
  await page.evaluate(() => window.scrollTo({ top: 760, behavior: "instant" }));

  const tabs = page.getByRole("tablist", { name: "Example app" });
  const selected = tabs.getByRole("tab", { selected: true });
  await page.mouse.move(700, 450);
  await page.mouse.down();
  await page.mouse.move(300, 450, { steps: 10 });
  await page.mouse.up();
  await expect(selected).toHaveText("AI Chat");
  expect(new URL(page.url()).pathname).toBe("/");

  await page.getByRole("button", { name: "Previous app" }).click();
  await page.getByRole("button", { name: "Previous app" }).click();
  await expect(selected).toHaveText("Analytics");
  await page.getByRole("button", { name: "Next app" }).click();
  await expect(selected).toHaveText("Calendar");
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo({ top: 760, behavior: "instant" }));
  const stage = (await page.locator("[data-slide]").first().locator("..").boundingBox())!;
  await page.mouse.click(stage.x + stage.width - 20, stage.y + stage.height / 2);
  await expect(selected).toHaveText("AI Chat");
  expect(new URL(page.url()).pathname).toBe("/");
});

test("landing app names drag, loop, and bring their app to the front", async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Example app" });
  const selected = tabs.getByRole("tab", { selected: true });
  await page.getByRole("link", { name: /^Open live app/ }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(3200);

  await tabs.getByRole("tab", { name: "AI Chat" }).click();
  await expect(selected).toHaveText("AI Chat");
  // A busy machine draws fewer frames, so wait for the name itself rather than the clock.
  const settled = async () => {
    await expect.poll(async () => Math.abs(((await selected.boundingBox())?.x ?? Infinity) - 115), { timeout: 15_000 }).toBeLessThan(3);
  };
  await settled();

  // A drag that starts on another name moves one step; it is not a press on that name.
  const box = (await tabs.getByRole("tab", { name: "File Manager" }).boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + box.height / 2);
  await page.mouse.down();
  await expect(selected).toHaveText("AI Chat");
  await page.mouse.move(box.x + 420, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(selected).toHaveText("Calendar");

  // Every selected name ends up on the page's left edge, however it was reached.
  for (const key of ["ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowRight"]) {
    await selected.press(key);
    await settled();
    await expect(selected).toBeFocused();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("landing edit switches change the component and its source", async ({
  page,
}) => {
  await page.goto("/");
  const edits = page.getByRole("group", { name: "Edits to Button" });
  const button = page.getByRole("button", { name: "Publish changes" });
  const source = page.getByRole("region", { name: "Source of Button" });
  const before = (await button.boundingBox())!.height;
  await expect(source.locator("ins", { hasText: "rounded-full" })).toBeVisible();
  await expect(source.locator("ins", { hasText: "min-h-14" })).toBeHidden();
  await edits.getByText("Make it taller").click();
  await expect(source.locator("ins", { hasText: "min-h-14" })).toBeVisible();
  await expect
    .poll(async () => (await button.boundingBox())!.height)
    .toBeGreaterThan(before);
  await edits.getByText("Round the corners").click();
  await expect(button).toHaveCSS("border-top-left-radius", "11px");
  await expect(source.locator("ins", { hasText: "rounded-full" })).toBeHidden();
  await edits.getByText("Use a bolder label").click();
  await expect(button).toHaveCSS("font-weight", "700");
  await expect(source.locator("ins", { hasText: "font-bold" })).toBeVisible();
});

test("landing switch edits resize the actual track and thumb together", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Component", exact: true });
  await tabs.getByRole("tab", { name: "Switch", exact: true }).click();
  const edits = page.getByRole("group", { name: "Edits to Switch" });
  const source = page.getByRole("region", { name: "Source of Switch" });
  const track = page.getByRole("switch", { name: "Notifications on" });
  const thumb = track.locator('[data-slot="switch-thumb"]');
  const rail = source.locator("ins", { hasText: "[--switch-rail:44px]" });
  await expect(rail).toBeVisible();
  await expect(track).toHaveCSS("width", "48px");
  await expect(thumb).toHaveCSS("width", "24px");
  await edits.getByText("Square it off").click();
  await expect(thumb).toHaveCSS("border-top-left-radius", "5px");
  await edits.getByText("Make it bigger").click();
  await expect(rail).toBeHidden();
  await expect(track).toHaveCSS("width", "34px");
  await expect(thumb).toHaveCSS("width", "16px");
});

test("landing edits are wired to the lines they change", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const edits = page.getByRole("group", { name: "Edits to Button" });
  await edits.scrollIntoViewIfNeeded();
  const wires = page.locator("[data-code] + svg > g");
  const shown = () => wires.evaluateAll((groups) => groups.map((group) => (group as SVGElement).style.opacity).join());
  await expect.poll(shown).toBe("1,0,0");
  await edits.getByText("Round the corners").click();
  await expect.poll(shown).toBe("0,0,0");
  await edits.getByText("Make it taller").click();
  await expect.poll(shown).toBe("0,1,0");
  // Scrolled out of the file's window, the wire has nothing to reach.
  await page.getByRole("region", { name: "Source of Button" }).evaluate((element) => element.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(shown).toBe("0,0,0");
});

test("landing source folds long class strings without removing them", async ({
  page,
}) => {
  await page.goto("/");
  const source = page.getByRole("region", { name: "Source of Button" });
  const toggle = page.getByRole("button", { name: "Show all classes" });
  const fold = source.locator("u").first();
  const size = () => fold.evaluate((element) => getComputedStyle(element).fontSize);
  expect(await size()).toBe("0px");
  expect((await fold.textContent())!.length).toBeGreaterThan(17);
  await expect(source).not.toContainText(/[\uE000-\uE00A]/);
  await toggle.click();
  expect(await size()).toBe("13px");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("landing loads no docs code until a link is pointed at", async ({
  page,
}) => {
  const docs: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/docs")) docs.push(request.url());
  });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: "instant" }));
  await page.waitForTimeout(1500);
  expect(docs).toEqual([]);
});

test("landing lists every way for an agent to connect", async ({ page }) => {
  await page.goto("/");
  for (const command of [
    "https://www.honestui.com/mcp",
    "curl https://www.honestui.com/api/v1/registry/switch",
    "npx honestui@latest add switch --dry-run",
  ]) {
    await expect(page.getByRole("button", { name: `Copy ${command}`, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "OpenAPI" })).toHaveAttribute("href", "/openapi.json");
});

test("landing agent section asks the site for real", async ({ page }) => {
  await page.goto("/");
  const response = page.getByRole("region", { name: "Response" });
  await page.getByRole("button", { name: "Run MCP server" }).click();
  await expect(response.getByRole("status")).toContainText(/^200 in \d+ ms/);
  await expect(response).toContainText("list_registry_items");
  await page.getByRole("button", { name: "Run Markdown" }).click();
  await expect(response).toContainText("# Switch");
});

test("landing product builds itself, then takes an invite", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const title = page.getByRole("heading", { name: "From one button to a whole product." });
  await title.scrollIntoViewIfNeeded();
  const product = page.getByLabel("Sample product");
  await expect(product).toHaveAttribute("inert", "", { timeout: 15_000 });
  await page.evaluate(() => {
    const stage = document.querySelector("[data-scene-start]")!.closest<HTMLElement>("[style*='--p']")!;
    const track = stage.parentElement!;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + track.offsetHeight - stage.offsetHeight - 90, behavior: "instant" });
  });
  await expect(product).not.toHaveAttribute("inert");
  await product.getByRole("button", { name: "Send invite" }).click();
  await expect(product.getByRole("cell", { name: "mae@osier.example" })).toBeVisible();
  await expect(product.getByText("14 of 15")).toBeVisible();
});

test("landing product is complete and usable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("heading", { name: "From one button to a whole product." }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("group", { name: "Sample product" }).getByRole("button", { name: "Send invite" })).toBeVisible({ timeout: 15_000 });
});

test("landing questions open one at a time and show their evidence", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Good questions. Honest answers." });
  const first = section.getByRole("button", { name: "What is Honest UI?" });
  await expect(first).toHaveAttribute("aria-expanded", "true");
  const accessible = section.getByRole("button", { name: "Are Honest UI components accessible?" });
  await accessible.focus();
  await accessible.press("Enter");
  await expect(accessible).toHaveAttribute("aria-expanded", "true");
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(section.getByText("npx honestui@latest add switch")).toBeHidden();
  await section.getByRole("switch", { name: "Email alerts" }).click();
  await expect(section.getByText("off", { exact: true })).toBeVisible();
});

test("landing divider trades the interface for its source", async ({ page }) => {
  await page.goto("/");
  const divider = page.getByRole("slider", { name: "Interface or source of Calendar" });
  const before = Number(await divider.getAttribute("aria-valuenow"));
  await divider.focus();
  await divider.press("ArrowLeft");
  expect(Number(await divider.getAttribute("aria-valuenow"))).toBeLessThan(before);
  await divider.press("End");
  await expect(divider).toHaveAttribute("aria-valuenow", "100");
});

test("landing runs the example under the pointer and still scrolls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(3200);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.mouse.move(400, 750);
  const app = page.frameLocator('iframe[name="honest-ui-live"]');
  await expect(app.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
});

test("landing live apps fit after rotation and keep the current draft", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const showcase = page.locator('section[aria-labelledby="showcase-title"]');
  await showcase.getByRole("button", { name: "Next app" }).click();
  await expect(showcase.getByRole("tab", { name: "AI Chat" })).toHaveAttribute("aria-selected", "true");
  await showcase.getByRole("button", { name: "Run here" }).click();
  const frame = showcase.locator('iframe[name="honest-ui-live"]');
  await expect(frame).toHaveAttribute("data-ready", "true");
  const prompt = frame.contentFrame().getByRole("textbox", { name: "Prompt" });
  await prompt.fill("Try a cooler palette");
  for (const [width, height, appWidth] of [[844, 390, 1360], [390, 844, 390]]) {
    await page.setViewportSize({ width, height });
    await expect(frame).toHaveAttribute("width", String(appWidth));
    await expect.poll(() => frame.evaluate((element) => {
      const slot = element.parentElement!.getBoundingClientRect();
      return Math.abs(element.getBoundingClientRect().height - slot.height);
    })).toBeLessThan(2);
    await expect(prompt).toHaveValue("Try a cooler palette");
  }
  await showcase.getByRole("button", { name: "Stop" }).click();
  await expect(frame).toHaveCount(0);
});

test("landing accent control recolors the wave", async ({ page }) => {
  await page.goto("/");

  const wave = page.locator('[data-slot="dither-wave"]').first();
  const sea = () =>
    wave.evaluate((element) => getComputedStyle(element).getPropertyValue("--sea"));
  const before = await sea();
  await page.getByText("Orange", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Orange" })).toBeChecked();
  await expect.poll(sea).not.toBe(before);

  const bar = page.getByRole("group", { name: "Theme for this page" });
  const code = bar.getByRole("region", { name: "Attributes for the root element" });
  await expect(code).toHaveText('data-accent-color="orange"');
  await bar.getByRole("slider", { name: "Radius" }).press("ArrowRight");
  await expect(code).toContainText('style={{ "--hui-radius-1": "6.3px"');
  const signUp = page.getByRole("button", { name: "Continue with GitHub" });
  await expect(signUp).toHaveCSS("border-top-left-radius", "9.5px");
  await bar.getByRole("slider", { name: "Radius" }).press("Home");
  await expect(signUp).toHaveCSS("border-top-left-radius", "0px");
  await bar.getByRole("button", { name: "Reset" }).click();
  await expect(signUp).toHaveCSS("border-top-left-radius", "9px");
  await expect(code).toBeHidden();
  await expect(bar.getByRole("button", { name: "Copy attributes" })).toBeDisabled();
});

test("landing closing names a component and installs the one it names", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const closing = page.getByRole("region", { name: "Start with one component." });
  const command = closing.locator("code");
  await closing.scrollIntoViewIfNeeded();
  await expect(command).toHaveText("npx honestui@latest add button");

  await closing.getByRole("button", { name: "button. Show another component" }).click();
  await expect(command).toHaveText("npx honestui@latest add dialog");
  await closing.getByRole("button", { name: "dialog. Show another component" }).focus();
  await page.keyboard.press("Enter");
  await expect(command).toHaveText("npx honestui@latest add slider");
  await expect(closing.getByRole("button", { name: "Copy npx honestui@latest add slider" })).toBeVisible();
});

test("landing command copies from its button and from its text", async ({
  context,
  page,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  const command = "npx honestui@latest init";
  const button = page.getByRole("button", { name: `Copy ${command}`, exact: true }).first();
  const row = button.locator("xpath=ancestor::div[1]");
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await button.focus();
  await page.keyboard.press("Enter");
  await expect(row.getByRole("status")).toHaveText("Copied");
  expect(await clipboard()).toBe(command);

  await expect(row).not.toHaveAttribute("data-copied");
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await row.locator("code").click();
  await expect(row).toHaveAttribute("data-copied");
  expect(await clipboard()).toBe(command);
});

test("landing headline is a switch that lets the sea in and out", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Honest UI: open-source React component library. Good interfaces. Honest code.");
  const sea = page.getByRole("switch", { name: "Sea" });
  const code = page.locator("code").filter({ hasText: "checked={" }).first();
  // With reduced motion the wave is clipped around the switch. Its layout
  // box stays in place so toggling it never shifts the rest of the page.
  const tide = page.locator('[data-tide] [data-slot="dither-wave"]').first();
  await expect(sea).toBeChecked();
  await expect(code).toContainText("checked={true}");
  const bounds = await tide.boundingBox();
  expect(bounds!.height).toBeGreaterThan(600);
  await expect(tide).toHaveCSS("clip-path", /^circle\(150% at /);

  await sea.click();
  await expect(code).toContainText("checked={false}");
  await expect(tide).toHaveCSS("clip-path", /^circle\(0% at /);
  expect(await tide.boundingBox()).toEqual(bounds);

  await sea.focus();
  await page.keyboard.press("Space");
  await expect(sea).toBeChecked();
  await expect(tide).toHaveCSS("clip-path", /^circle\(150% at /);
});

test("published comparisons are discoverable while drafts stay private", async ({
  page,
  request,
}) => {
  const publishedComparisons = [
    "shadcn-ui",
    "magic-ui",
    "aceternity-ui",
    "mantine",
  ];

  await page.goto("/compare");

  await expect(
    page.getByRole("heading", { name: "Compare HonestUI" }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /^index, follow/,
  );
  for (const slug of publishedComparisons) {
    const comparisonLink = page.locator(`a[href="/compare/${slug}"]`);
    await expect(comparisonLink).toBeVisible();
  }

  for (const slug of publishedComparisons) {
    const comparisonResponse = await page.goto(`/compare/${slug}`);
    expect(comparisonResponse?.status(), slug).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://www.honestui.com/compare/${slug}`,
    );

    const internalLinks = await page
      .locator('article a[href^="/"]')
      .evaluateAll((links) => [
        ...new Set(links.map((link) => link.getAttribute("href"))),
      ]);

    for (const href of internalLinks) {
      if (!href) continue;

      const linkedResponse = await request.get(href);
      expect(linkedResponse.status(), `${slug} links to ${href}`).toBeLessThan(
        400,
      );
    }
  }

  const oldShadcnSlugResponse = await page.goto("/compare/shadcn");
  expect(oldShadcnSlugResponse?.status()).toBe(404);

  const draftResponse = await page.goto("/compare/example-library");
  expect(draftResponse?.status()).toBe(404);

  await page.goto("/sitemap.xml");
  for (const slug of publishedComparisons) {
    await expect(page.locator("body")).toContainText(`/compare/${slug}`);
  }
  await expect(page.locator("body")).not.toContainText("example-library");
});

test("comparison switch moves the highlight to the other library", async ({
  page,
}) => {
  await page.goto("/compare/mantine");

  const switches = page.getByRole("switch", { name: "Highlight Mantine instead of HonestUI" });
  const sides = page.locator("[data-side]").first();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("HonestUI vs Mantine");
  await expect(switches).toHaveCount(2);
  await expect(sides).toHaveAttribute("data-side", "honest");

  await switches.first().focus();
  await page.keyboard.press("Space");
  await expect(sides).toHaveAttribute("data-side", "other");
  await expect(switches.last()).toBeChecked();

  // Every section of the guide is still there, whatever it is laid out as.
  for (const name of ["The short answer", "Quick comparison", "When HonestUI fits better", "When Mantine fits better", "Common questions"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "Which library is better for charts?" }).click();
  await expect(page.getByText("Mantine's chart package mostly uses Recharts.")).toBeVisible();
});

test("blur token previews compare sharp and blurred halves", async ({
  page,
}) => {
  await page.goto("/docs/theme/effects");

  await expect(
    page.getByText(
      "Each preview keeps the left half sharp and applies the listed backdrop blur to the right half.",
    ),
  ).toBeVisible();

  const previews = page.locator('[data-token-preview="blur"]');
  await expect(previews).toHaveCount(4);
  await expect(previews.first()).toContainText("SharpBlurred");

  const filters = await page
    .locator('[data-token-preview-effect="blur"]')
    .evaluateAll((elements) =>
      elements.map((element) => getComputedStyle(element).backdropFilter),
    );
  expect(filters).toEqual([
    "blur(0.5px)",
    "blur(1px)",
    "blur(2px)",
    "blur(4px)",
  ]);
});

// Sample beside the top of the letters. The composited fill includes sheen
// and translucent badge colors that backgroundColor alone cannot measure.
async function renderedLabelContrast(control: Locator) {
  const png = await control.screenshot({ animations: "disabled", scale: "css" });
  const [label, background] = await control.evaluate(async (element, src) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    const pixel = (x: number, y: number) => {
      const [r, g, b] = context.getImageData(x, y, 1, 1).data;
      return `rgb(${r} ${g} ${b})`;
    };
    context.drawImage(image, 0, 0);
    const fill = pixel(6, Math.floor(image.height * 0.3));
    const pseudo = element.matches(":placeholder-shown") ? "::placeholder" : null;
    context.fillStyle = getComputedStyle(element, pseudo).color;
    context.fillRect(0, 0, 1, 1);
    return [pixel(0, 0), fill];
  }, `data:image/png;base64,${png.toString("base64")}`);
  return wcagContrast(label, background);
}

for (const [component, example, selector] of [
  ["calendar", "calendar-multiple", "[data-outside] > button"],
  ["textarea", "textarea-sizes", 'textarea[placeholder="Borderless"]'],
] as const) {
  test(`${component} muted text stays legible over a hover fill`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(`/docs/components/${component}`);
    const preview = page.locator(`[data-component-preview="${example}"]`);
    await preview.scrollIntoViewIfNeeded();
    const control = preview.locator(`[data-slot="preview"] ${selector}`).first();
    await control.hover();
    expect(await renderedLabelContrast(control)).toBeGreaterThanOrEqual(4.5);
  });
}

for (const [colorScheme, accent, component, example, text] of [
  ["light", "Red", "badge", "badge-demo", "In review"],
  ["dark", "Red", "toggle", "toggle-group-multiple", "Open"],
  ["light", "Amber", "toggle", "toggle-demo", "Show grid"],
] as const) {
  test(`${accent} accent text stays legible on a ${colorScheme} ${component}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(`/docs/components/${component}`);
    const preview = page.locator(`[data-component-preview="${example}"]`);
    await preview.scrollIntoViewIfNeeded();
    const label = preview
      .locator(`[data-slot="preview"] [data-slot="${component}"]`)
      .filter({ hasText: text });
    await expect(label).toBeVisible();
    await page.getByRole("button", { name: "Customize" }).click();
    await chooseCustomizerOption(page, "Accent color", accent);
    await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();
    await label.hover();
    expect(await renderedLabelContrast(label)).toBeGreaterThanOrEqual(4.5);
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`notifications keep readable titles and actions in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/docs/components/toast");
    const demo = async (example: string, name: string) => {
      const preview = page.locator(`[data-component-preview="gooey-toast-${example}"] [data-slot="preview"]`);
      await preview.scrollIntoViewIfNeeded();
      return preview.getByRole("button", { name });
    };
    const loading = await demo("promise", "Publish album");
    await loading.press("Enter");
    const toast = page.locator("[data-gooey-toast]");
    const title = toast.locator('[data-gooey-title][data-state="loading"]');
    await expect(title).toBeVisible();
    const [label, pill] = await toast.evaluate((node) => [
      getComputedStyle(node.querySelector("[data-gooey-title]")!).color,
      getComputedStyle(node.querySelector("[data-gooey-pill]")!).fill,
    ]);
    expect(wcagContrast(label, pill)).toBeGreaterThanOrEqual(4.5);
    await expect(toast).toContainText("Album published");

    const trigger = await demo("with-button", "Delete photo");
    await trigger.press("Enter");
    await expect(toast).toContainText("Photo deleted");
    await toast.getByRole("button", { name: "Dismiss notification" }).focus();
    await page.keyboard.press("Tab");
    const undo = toast.getByRole("button", { name: "Undo" });
    await expect(undo).toBeFocused();
    expect(await renderedLabelContrast(undo)).toBeGreaterThanOrEqual(4.5);
    await undo.hover();
    expect(await renderedLabelContrast(undo)).toBeGreaterThanOrEqual(4.5);
    await page.keyboard.press("Enter");
    await expect(toast).toContainText("Photo restored");
    await expect(trigger).toBeFocused();
  });

  test(`searchable select placeholders stay legible in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/docs/components/select");
    const preview = page.locator('[data-component-preview="select-searchable"] [data-slot="preview"]');
    await preview.scrollIntoViewIfNeeded();
    await preview.getByRole("combobox", { name: "Time zone" }).press("Space");
    const input = page.getByRole("combobox", { name: "Search cities…" });
    await expect(input).toBeFocused();
    expect(await renderedLabelContrast(input)).toBeGreaterThanOrEqual(4.5);
  });

  test(`accent labels keep enough contrast in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/docs/components/button");
    const preview = page.locator(
      '[data-component-preview="button-variants"] [data-slot="preview"]',
    );
    await preview.scrollIntoViewIfNeeded();
    const upgrade = preview.locator("button").filter({ hasText: "Upgrade" });
    await expect(upgrade).toBeVisible();

    const backgrounds = new Set<string>();
    for (const accent of ["Red", "Green", "Amber", "Mint", "Orange", "Blue"]) {
      await page.getByRole("button", { name: "Customize" }).click();
      await chooseCustomizerOption(page, "Accent color", accent);
      await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();
      await page.mouse.move(0, 0);
      const [color, background] = await upgrade.evaluate((button) => {
        const style = getComputedStyle(button);
        return [style.color, style.backgroundColor];
      });
      expect(wcagContrast(color, background), accent).toBeGreaterThanOrEqual(4.5);
      backgrounds.add(background);

      // The highlight changes the actual color behind the label. Sample the
      // rendered fill in each pointer state, including while the mouse is down.
      expect(await renderedLabelContrast(upgrade), accent).toBeGreaterThanOrEqual(4.5);
      await upgrade.hover();
      expect(await renderedLabelContrast(upgrade), `${accent} hover`).toBeGreaterThanOrEqual(4.5);
      await page.mouse.down();
      expect(await renderedLabelContrast(upgrade), `${accent} pressed`).toBeGreaterThanOrEqual(4.5);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    expect(backgrounds.size).toBe(6);
  });
}

test("each radius preset rounds every step and its button in the same direction", async ({ page }) => {
  await page.goto("/docs/components/button");
  const button = page.locator('[data-component-preview="button-demo"]').getByRole("button", { name: "Publish" });
  await expect(button).toBeVisible();
  await page.getByRole("button", { name: "Customize" }).click();

  let previous: number[] | undefined;
  for (const [name, radius] of [
    ["None", "0px"],
    ["Extra small", "2px"],
    ["Small", "5px"],
    ["Medium", "9px"],
    ["Large", "13px"],
    ["Extra large", "19px"],
  ]) {
    await chooseCustomizerOption(page, "Radius", name);
    await expect(button).toHaveCSS("border-top-left-radius", radius);
    const steps = await button.evaluate((element) => {
      const styles = getComputedStyle(element);
      return [1, 2, 3, 4, 5, 6].map((step) =>
        parseFloat(styles.getPropertyValue(`--hui-radius-${step}`)),
      );
    });
    if (previous) {
      for (const [index, step] of steps.entries()) {
        expect(step, `${name} radius ${index + 1}`).toBeGreaterThan(previous[index]);
      }
    } else {
      expect(steps).toEqual([0, 0, 0, 0, 0, 0]);
    }
    previous = steps;
  }
});

test("revealing options in a fixed panel or toolbar leaves the document in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/button");
  const y = await page.evaluate(() => {
    window.scrollTo({ top: 120, behavior: "instant" });
    return window.scrollY;
  });
  const reveal = (item: Locator) => item.evaluate((element) => {
    element.scrollIntoView({ block: "start", behavior: "instant" });
    return window.scrollY;
  });
  await page.getByRole("button", { name: /^Documentation framework:/ }).click();
  const html = page.getByRole("menuitemradio", { name: "HTML", exact: true });
  await expect(html).toBeVisible();
  expect.soft(await reveal(html)).toBe(y);
  await page.keyboard.press("Escape");
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await page.getByRole("button", { name: "Customize" }).click();
  await page.getByRole("combobox", { name: "Effects" }).click();
  const flat = page.getByRole("option", { name: "Flat" });
  await expect(flat).toBeVisible();
  expect(await reveal(flat)).toBe(y);
});

test("closing the customizer restores focus unless a preview has already taken it", async ({ page }) => {
  await page.goto("/docs/components/button");
  const trigger = page.getByRole("button", { name: "Customize" });
  const sheet = page.locator('[data-slot="sheet-popup"]');
  await trigger.focus();
  await trigger.press("Enter");
  await expect(sheet).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.click();
  const publish = page.locator('[data-component-preview="button-demo"]').getByRole("button", { name: "Publish" });
  await sheet.getByRole("button", { name: "Done" }).click();
  await publish.focus();
  await expect(sheet).toHaveCount(0);
  await expect(publish).toBeFocused();
});

test("flat buttons show a press through color without adding depth", async ({ page }) => {
  await page.goto("/docs/components/button");
  const demo = page.locator('[data-component-preview="button-demo"]');
  await page.getByRole("button", { name: "Customize" }).click();
  await chooseCustomizerOption(page, "Effects", "Flat");
  await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();

  for (const name of ["Publish", "Save draft"]) {
    const button = demo.getByRole("button", { name });
    await expect(button).toHaveCSS("background-image", "none");
    await button.hover();
    const hoverColor = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.mouse.down();
    try {
      const pressed = await button.evaluate((element) => {
        const style = getComputedStyle(element);
        return { active: element.matches(":active"), color: style.backgroundColor, shadow: style.boxShadow };
      });
      expect(pressed.active).toBe(true);
      expect(pressed.color).not.toBe(hoverColor);
      expect(pressed.shadow).not.toContain("inset");
    } finally {
      await page.mouse.up();
    }
  }
});

test("every theme customizer dimension updates previews and persists", async ({
  page,
}) => {
  await page.goto("/docs/components/button");
  await page.getByRole("button", { name: "Customize" }).click();

  await chooseCustomizerOption(page, "Accent color", "Orange");
  await chooseCustomizerOption(page, "Typography", "Classic Serif");
  await chooseCustomizerOption(page, "Spacing", "Relaxed");
  await chooseCustomizerOption(page, "Radius", "Large");
  await chooseCustomizerOption(page, "Effects", "Expressive");

  const preview = page.locator('[data-slot="preview"]').first();
  await expect
    .poll(() => readCustomizedTheme(preview))
    .toEqual({
      accent: "orange",
      effects:
        "0 1px 2px oklch(0 0 0 / 0.12), 0 5px 12px oklch(0 0 0 / 0.08)",
      fontTitle: 'Georgia, "Times New Roman", serif',
      gray: "mauve",
      radius: "8px",
      spacing: "10px",
    });

  await page.getByRole("button", { name: "Done" }).click();
  const hydrationWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat|Minified React error #418/i.test(message.text())) {
      hydrationWarnings.push(message.text());
    }
  });
  await page.reload();

  await expect
    .poll(() => readCustomizedTheme(preview))
    .toEqual({
      accent: "orange",
      effects:
        "0 1px 2px oklch(0 0 0 / 0.12), 0 5px 12px oklch(0 0 0 / 0.08)",
      fontTitle: 'Georgia, "Times New Roman", serif',
      gray: "mauve",
      radius: "8px",
      spacing: "10px",
    });
  const swatch = page.getByRole("button", { name: "Customize" }).locator("[style*='--swatch']");
  await expect(swatch).toHaveCSS("--swatch", "oklch(0.6908 0.1909 45.02)");
  expect(hydrationWarnings).toEqual([]);
});

test("theme customization reaches dialog and select portal content", async ({
  page,
}) => {
  await page.goto("/docs/components/dialog");
  await page.getByRole("button", { name: "Customize" }).click();
  await chooseCustomizerOption(page, "Style preset", "Editorial");
  await page.getByRole("button", { name: "Done" }).click();

  await page.getByRole("button", { name: "Open Dialog" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Edit profile" });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => readCustomizedTheme(dialog))
    .toMatchObject({
      accent: "orange",
      fontTitle: 'Georgia, "Times New Roman", serif',
      radius: "8px",
      spacing: "10px",
    });

  await page.getByRole("button", { name: "Cancel" }).click();
  await page.goto("/docs/components/select");
  await page
    .locator('[data-slot="preview"] [data-slot="select-trigger"]')
    .first()
    .click();

  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expect
    .poll(() => readCustomizedTheme(listbox))
    .toMatchObject({
      accent: "orange",
      fontTitle: 'Georgia, "Times New Roman", serif',
      radius: "8px",
      spacing: "10px",
    });
});

test("every landing source edit remains available and points to code", async ({ page }) => {
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Component", exact: true });
  for (const name of ["Button", "Dialog", "Slider", "Switch", "Table"]) {
    await tabs.getByRole("tab", { name, exact: true }).click();
    const edits = page.getByRole("group", { name: "Edits to " + name });
    const source = page.getByRole("region", { name: "Source of " + name });
    const count = name === "Button" ? 3 : 2;
    await expect(edits.getByRole("switch")).toHaveCount(count);
    for (let index = 0; index < count; index++) {
      await expect(source.locator(`[data-edit="${index}"] ins`).first()).toBeAttached();
    }
  }
});

test("pressed token previews respond to Space and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/docs/theme/effects");
  const buttons = page.getByRole("button", { name: "Press me", exact: true });
  await expect(buttons).toHaveCount(2);
  const compact = buttons.last();
  await compact.focus();
  await page.keyboard.down("Space");
  try {
    await expect(compact).not.toHaveCSS("scale", "none");
  } finally {
    await page.keyboard.up("Space");
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const button of await buttons.all()) {
    await button.focus();
    await page.keyboard.down("Space");
    try {
      await expect(button).not.toHaveCSS("filter", "none");
      await expect(button).toHaveCSS("scale", "none");
    } finally {
      await page.keyboard.up("Space");
    }
    await expect(button).toHaveCSS("filter", "none");
  }
});

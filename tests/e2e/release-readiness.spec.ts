import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const analyticsPreferenceStorageKey = "honestui.analytics-enabled.v1";

function isAnalyticsRequest(url: string) {
  return (
    url.includes("/_vercel/insights/") ||
    url.includes("va.vercel-scripts.com")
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
  const trigger = page.getByRole("combobox", { name: label });
  await trigger.click();
  await page
    .getByRole("option", { name: new RegExp(`^${option}(?:\\s|$)`) })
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

test("alert dialog has a recognizable docs navigation icon", async ({
  page,
}) => {
  await page.goto("/docs/components/alert-dialog");

  const alertDialogLink = page.getByRole("link", {
    exact: true,
    name: "Alert Dialog",
  });

  await expect(alertDialogLink).toBeVisible();
  await expect(alertDialogLink.locator("svg")).toHaveCount(1);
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
    ["Google", 0.47],
    ["GitHub", 0.47],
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

test("developer resources have a recognizable docs navigation icon", async ({
  page,
}) => {
  await page.goto("/docs/contributing");

  const developerResources = page.getByRole("link", {
    name: "Developer Resources",
    exact: true,
  });
  await expect(developerResources).toBeVisible();
  await expect(
    developerResources.locator('svg[data-icon="book"]'),
  ).toHaveCount(1);
});

test("landing example tabs follow native keyboard behavior", async ({
  page,
}) => {
  await page.goto("/");

  const tabs = page.getByRole("tablist", { name: "Example app" });
  const analytics = tabs.getByRole("tab", { name: "Analytics" });
  const projects = tabs.getByRole("tab", { name: "Projects" });
  await expect(analytics).toHaveAttribute("aria-selected", "true");
  await analytics.focus();
  await analytics.press("ArrowRight");
  await expect(projects).toBeFocused();
  await projects.press("Enter");
  await expect(projects).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("link", { name: "Open live app: Project Board" }),
  ).toHaveAttribute("href", "/examples/project-board");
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
  expect(
    await page.evaluate(() => document.getAnimations().length),
  ).toBe(0);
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
  await page.mouse.move(1000, 450);
  await page.mouse.down();
  await page.mouse.move(600, 450, { steps: 10 });
  await page.mouse.up();
  await expect(selected).toHaveText("Projects");
  expect(new URL(page.url()).pathname).toBe("/");

  await page.getByRole("button", { name: "Previous app" }).click();
  await page.getByRole("button", { name: "Previous app" }).click();
  await expect(selected).toHaveText("Studio");
  await page.getByRole("button", { name: "Next app" }).click();
  await expect(selected).toHaveText("Analytics");
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo({ top: 760, behavior: "instant" }));
  const stage = (await page.locator("[data-slide]").first().locator("..").boundingBox())!;
  await page.mouse.click(stage.x + stage.width - 20, stage.y + stage.height / 2);
  await expect(selected).toHaveText("Projects");
  expect(new URL(page.url()).pathname).toBe("/");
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

test("landing agent tabs switch what you copy without moving the page", async ({
  page,
}) => {
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Ways to connect" });
  await expect(page.getByRole("button", { name: "Copy https://www.honestui.com/mcp" })).toBeVisible();
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();

  await tabs.getByRole("tab", { name: "MCP server" }).press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "REST API" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: "OpenAPI" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Server card" })).toBeHidden();
  expect(await height()).toBe(before);

  await tabs.getByRole("tab", { name: "CLI" }).click();
  await expect(page.getByRole("region", { name: "CLI result" })).toContainText("components/ui/switch.tsx");
  expect(await height()).toBe(before);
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
  await bar.getByRole("button", { name: "Reset" }).click();
  await expect(code).toBeHidden();
  await expect(bar.getByRole("button", { name: "Copy attributes" })).toBeDisabled();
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

test("every theme customizer dimension updates previews and persists", async ({
  page,
}) => {
  await page.goto("/docs/components/button");
  await page.getByRole("button", { name: "Customize" }).click();

  await chooseCustomizerOption(page, "Colors", "Orange");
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
      radius: "4px",
      spacing: "10px",
    });

  await page.getByRole("button", { name: "Done" }).click();
  await page.reload();

  await expect
    .poll(() => readCustomizedTheme(preview))
    .toEqual({
      accent: "orange",
      effects:
        "0 1px 2px oklch(0 0 0 / 0.12), 0 5px 12px oklch(0 0 0 / 0.08)",
      fontTitle: 'Georgia, "Times New Roman", serif',
      gray: "mauve",
      radius: "4px",
      spacing: "10px",
    });
});

test("theme customization reaches dialog and select portal content", async ({
  page,
}) => {
  await page.goto("/docs/components/dialog");
  await page.getByRole("button", { name: "Customize" }).click();
  await chooseCustomizerOption(page, "Style", "Editorial");
  await page.getByRole("button", { name: "Done" }).click();

  await page.getByRole("button", { name: "Open Dialog" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Edit profile" });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => readCustomizedTheme(dialog))
    .toMatchObject({
      accent: "orange",
      fontTitle: 'Georgia, "Times New Roman", serif',
      radius: "4px",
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
      radius: "4px",
      spacing: "10px",
    });
});

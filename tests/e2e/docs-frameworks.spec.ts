import { expect, test, type Page } from "@playwright/test";

function frameworkTrigger(page: Page) {
  return page.getByRole("button", { name: /^Documentation framework:/ });
}

async function chooseFramework(page: Page, name: string) {
  await frameworkTrigger(page).click();
  const option = page.getByRole("menuitemradio", { name, exact: true });
  const logo = option.locator('[data-slot="framework-logo"]');
  await expect(logo).toBeVisible();
  if (name === "Angular" || name === "Rails") {
    await expect.poll(() => logo.locator("img").evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await option.click();
  await expect(frameworkTrigger(page)).toHaveAccessibleName(`Documentation framework: ${name}`);
}

test("the docs dock switches installation, examples, and Markdown and remembers the selection", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/components/alert");
  const framework = frameworkTrigger(page);
  await expect(framework).toHaveAttribute("data-framework", "react");
  await expect(page.getByRole("tab", { name: "CLI" })).toBeVisible();

  await framework.focus();
  await framework.press("ArrowDown");
  const menu = page.getByRole("menu", { name: /^Documentation framework:/ });
  await expect(menu.getByRole("menuitemradio", { name: "React" })).toHaveAttribute("aria-checked", "true");
  await expect(menu.locator('[data-slot="framework-logo"]')).toHaveCount(9);
  await expect(menu).toHaveAttribute("data-side", "top");
  await menu.getByRole("menuitemradio", { name: "HTML" }).click();
  const guide = page.locator('article[data-docs-framework="html"]');
  await expect(guide.getByRole("heading", { name: "Installation" })).toBeVisible();
  for (const name of ["Overview", "Examples", "Accessibility", "API reference"]) {
    await expect(guide.getByRole("heading", { name, exact: true })).toBeAttached();
  }
  const billingNotice = guide.locator('[data-component-preview="alert-billing-notice"]');
  await expect(billingNotice.locator('[data-framework-preview="html"]').getByRole("alert")).toContainText("Payment method expires soon");
  await billingNotice.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(billingNotice.locator("pre")).toContainText("hui-alert");
  await expect(billingNotice.locator("pre")).toContainText("Update the card on file before June 14");
  const tools = page.getByRole("group", { name: "Page tools" });
  await expect(tools.getByRole("button", { name: /copy/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Copy Page", exact: true }).click();
  await expect(page.getByText("Page copied to the clipboard.").first()).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("# Alert · HTML");

  await page.goto("/docs/components/tabs");
  await expect(framework).toHaveAttribute("data-framework", "html");
  async function changeTabs(id: string) {
    const preview = page.locator(`[data-component-preview="tabs-demo"] [data-framework-preview="${id}"]`);
    await preview.getByRole("tab", { name: "Notifications" }).click();
    const panel = preview.getByRole("tabpanel");
    await expect(panel).toContainText("Weekly digest");
    const digest = panel.getByRole("switch");
    await expect(digest).toBeChecked();
    await digest.press("Space");
    await expect(digest).not.toBeChecked();
  }
  await changeTabs("html");
  for (const [id, name] of [["svelte", "Svelte"], ["angular", "Angular"], ["vue", "Vue"]]) {
    await chooseFramework(page, name);
    await changeTabs(id);
  }

  await expect(page.locator('article[data-docs-framework="vue"]')).toContainText("Example.vue");
  await expect(page.locator('article[data-docs-framework="vue"]')).toContainText("isCustomElement");
  await page.reload();
  await expect(framework).toHaveAttribute("data-framework", "vue");

  await page.goto("/docs/animated/action-swap");
  const swap = page.locator('hui-catalog[type="demo/action-swap-demo"] button').first();
  await expect(swap).toBeVisible();
  const initial = await swap.textContent();
  await swap.click();
  await expect(swap).not.toHaveText(initial!);
  await expect(page.locator('article[data-docs-framework="vue"]')).toContainText("honestui/elements/catalog");
  await chooseFramework(page, "React");
  await expect(framework).toHaveAttribute("data-framework", "react");
});

test("framework selection fits a narrow screen and loads the Angular and chart examples", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/docs/components/button");
  const framework = frameworkTrigger(page);
  await chooseFramework(page, "WordPress");
  await expect(page.locator('article[data-docs-framework="wordpress"]')).toContainText("wp_enqueue_style");
  const box = await framework.boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);

  for (const [id, name, expected] of [
    ["svelte", "Svelte", "Example.svelte"],
    ["rails", "Rails", "stylesheet_link_tag"],
    ["django", "Django", "{% load static %}"],
    ["webflow", "Webflow", "Code Embed"],
    ["angular", "Angular", "CUSTOM_ELEMENTS_SCHEMA"],
  ]) {
    await chooseFramework(page, name);
    await expect(page.locator(`article[data-docs-framework="${id}"]`)).toContainText(expected);
  }
  await page.goto("/docs/charts/bar-chart/static");
  await expect(framework).toHaveAttribute("data-framework", "angular");
  await expect(page.locator('article[data-docs-framework="angular"]')).toContainText('[options]="chartOptions"');
  const chartPreview = page.locator('[data-component-preview="ex-echarts-bar-chart"]');
  await chartPreview.scrollIntoViewIfNeeded();
  await expect(chartPreview.locator('[data-framework-preview="angular"] canvas').first()).toBeVisible();
});

test("the GenUI guide supplies an interactive reply in each framework", async ({ page }) => {
  await page.goto("/docs/ai/generative/intelligent");
  for (const name of ["HTML", "Vue", "Angular", "Svelte", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, name);
    const guide = page.locator(`article[data-docs-framework="${name.toLowerCase()}"]`);
    const sample = guide.locator("pre").filter({ hasText: "generative/reply" }).first();
    await expect(sample).toContainText("useState(7)");
    await expect(sample).toContainText("Bread flour");
    await expect(sample).toContainText("onChange={setN}");
  }
});

test("every framework offers interactive catalog demos and copyable blocks and screens", async ({ page }) => {
  await page.goto("/docs/ai/approval-card");
  for (const name of ["HTML", "Vue", "Angular", "Svelte", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, name);
    const guide = page.locator(`article[data-docs-framework="${name.toLowerCase()}"]`);
    await expect(guide.locator('hui-catalog[type="demo/approval-card-demo"]').first()).toContainText("Which invoices");
    await expect(guide).toHaveAttribute("data-docs-framework-markdown", /ai\/approval-card#ApprovalCard/);
  }
  for (const [slug, type] of [
    ["product/data-table", "product/data-table#DataTable"],
    ["marketing/logos", "block/logos-customer-context"],
    ["saas/auth", "block/auth-sign-in"],
    ["examples", "screen/analytics-dashboard"],
  ]) {
    await page.goto(`/docs/${slug}`);
    const article = page.locator('article[data-docs-framework="webflow"]');
    await expect(article).toContainText(type);
    await expect(article).toHaveAttribute("data-docs-framework-markdown", new RegExp(type));
  }
});

test("the sidebar exposes every library across frameworks", async ({ page }) => {
  await page.goto("/docs/components/alert");
  const picker = page.getByRole("button", { name: /^Library:/ });
  const menu = page.getByRole("menu", { name: /^Library:/ });

  await picker.click();
  await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
  await expect(menu.getByRole("menuitemradio", { name: /Components/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await chooseFramework(page, "HTML");
  await picker.click();
  await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
  for (const name of [/Components/, /Blocks/, /Charts/, /Icons & Assets/, /Shaders/, /Examples/]) {
    await expect(menu.getByRole("menuitemradio", { name })).toBeVisible();
  }
  await expect(menu.getByRole("separator")).toHaveCount(2);
  await menu.getByRole("menuitemradio", { name: /Charts/ }).click();
  await expect(picker).toHaveAccessibleName("Library: Charts");

  await page.goto("/docs/product");
  await expect(page.locator('article[data-docs-framework="html"]')).toContainText("Data Grid");
  await expect(picker).toHaveAccessibleName("Library: Components");
  await chooseFramework(page, "Vue");
  await picker.click();
  await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
  await page.keyboard.press("Escape");
  await chooseFramework(page, "React");
  await expect(picker).toHaveAccessibleName("Library: Components");
  const components = page.getByRole("group", { name: "Components", exact: true });
  await expect(components.getByRole("link", { name: "Product" })).toHaveAttribute("aria-current", "location");
  await components.getByRole("link", { name: "Animated" }).click();
  await expect(page).toHaveURL(/\/docs\/animated$/);
  await components.getByRole("link", { name: "AI" }).click();
  await expect(page).toHaveURL(/\/docs\/ai$/);
  await picker.click();
  await expect(menu.getByRole("menuitemradio")).toHaveCount(6);
  await menu.getByRole("menuitemradio", { name: /Blocks/ }).click();
  await expect(page).toHaveURL(/\/docs\/marketing$/);
  await page.getByRole("group", { name: "Blocks" }).getByRole("link", { name: "SaaS" }).click();
  await expect(page).toHaveURL(/\/docs\/saas$/);
  await expect(picker).toHaveAccessibleName("Library: Blocks");
});

test("the button preview keeps the React layout and styles in every framework", async ({ page }) => {
  await page.goto("/docs/components/button");
  const demo = page.locator('[data-component-preview="button-demo"]');
  const preview = demo.locator('[data-slot="preview"]');
  await demo.scrollIntoViewIfNeeded();

  async function measure() {
    const button = preview.getByRole("button", { name: "Save draft" });
    await expect(button).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(2, 2);
    return button.evaluate((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const frame = element.closest('[data-slot="preview"]')!.getBoundingClientRect();
      return {
        x: rect.x - frame.x,
        y: rect.y - frame.y,
        width: rect.width,
        height: rect.height,
        background: style.backgroundColor,
        border: style.borderColor,
        color: style.color,
        shadow: style.boxShadow,
        font: style.font,
        frameHeight: frame.height,
      };
    });
  }

  const reference = await measure();
  for (const name of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, name);
    await expect.poll(measure, { message: name }).toEqual(reference);
  }
});

test("HTML demos keep the authored alert form and modal interactions", async ({ page }) => {
  await page.goto("/docs/components/alert");
  await chooseFramework(page, "HTML");
  const invite = page.locator('[data-component-preview="alert-demo"]');
  await invite.scrollIntoViewIfNeeded();
  await invite.getByRole("textbox", { name: "Work email" }).fill("demo@example.com");
  await invite.getByRole("button", { name: "Send invite" }).click();
  await expect(invite.getByRole("alert")).toContainText("demo@example.com can now join");

  await page.goto("/docs/components/dialog");
  const dialog = page.locator('[data-component-preview="dialog-demo"]');
  await dialog.getByRole("button", { name: "Open Dialog" }).click();
  await expect(page.getByRole("dialog", { name: "Edit profile" })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Edit profile" })).toBeHidden();
});

test("the framework chart keeps the React chart's size and placement", async ({ page }) => {
  await page.goto("/docs/charts/bar-chart/static");
  const preview = page.locator('[data-component-preview="ex-echarts-bar-chart"] [data-slot="preview"]');
  await preview.scrollIntoViewIfNeeded();

  async function chartSize() {
    const canvas = preview.locator("canvas").first();
    if (!await canvas.isVisible()) return null;
    return canvas.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const frame = element.closest('[data-slot="preview"]')!.getBoundingClientRect();
      return { left: rect.left - frame.left, top: rect.top - frame.top, width: rect.width, height: rect.height };
    });
  }

  await expect.poll(chartSize).not.toBeNull();
  const react = await chartSize();
  await chooseFramework(page, "HTML");
  await expect.poll(chartSize).toEqual(react);
  await chooseFramework(page, "Angular");
  await expect.poll(chartSize).toEqual(react);
});

test("Get Started keeps the walkthrough and uses the selected framework", async ({ page }) => {
  await page.goto("/docs/get-started");
  await chooseFramework(page, "HTML");
  const guide = page.locator('article[data-docs-framework="html"]');
  await expect(guide.getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(guide.getByRole("heading", { name: /Use the component/ })).toBeVisible();
  await expect(guide.getByRole("heading", { name: "Make it yours" })).toBeVisible();
  await expect(guide.locator("pre").filter({ hasText: 'class="hui-button"' })).toHaveCount(1);
  const preview = guide.locator('[data-component-preview="button-default"]');
  await preview.scrollIntoViewIfNeeded();
  await expect(preview.locator('[data-framework-preview="html"] button')).toBeVisible();
});

test("portable checkboxes keep their control size and underline tabs keep their variant", async ({ page }) => {
  await page.goto("/docs/components/checkbox");
  const checkboxDemo = page.locator('[data-component-preview="checkbox-demo"]');
  await checkboxDemo.scrollIntoViewIfNeeded();
  const control = checkboxDemo.locator('span[data-slot="checkbox"]');
  const size = async () => control.evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: style.width, height: style.height, border: style.borderRadius };
  });
  await expect(control).toBeVisible();
  const reactSize = await size();
  await chooseFramework(page, "HTML");
  await expect.poll(size).toEqual(reactSize);
  const checkbox = checkboxDemo.getByRole("checkbox", { name: "Email me about new comments" });
  await checkbox.focus();
  await page.keyboard.press("Space");
  await expect(checkbox).toBeChecked();

  await page.goto("/docs/components/tabs");
  const variants = page.locator('[data-component-preview="tabs-variants"]');
  await variants.scrollIntoViewIfNeeded();
  const underline = variants.getByRole("tablist", { name: "Project, underline" });
  await expect(underline).toHaveAttribute("data-variant", "plain");
  await expect(underline.locator(".hui-tab-indicator")).toHaveCSS("height", "2px");
});

test("the HTML select excludes decorative initials from its value and typeahead", async ({ page }) => {
  await page.goto("/docs/components/select");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "select-demo");
  const select = preview.getByRole("combobox", { name: "Framework", exact: true });
  await expect(select).toMatchAriaSnapshot('- combobox "Framework": Next.js');
  await expect(select.locator('[data-slot="select-value-icon"]')).toHaveAttribute("aria-hidden", "true");
  await select.press("v");
  await select.press("i");
  await expect(select).toMatchAriaSnapshot('- combobox "Framework": Vite');
  await select.click();
  await page.getByRole("option", { name: "Astro", exact: true }).click();
  await expect(select).toMatchAriaSnapshot('- combobox "Framework": Astro');
});

test("framework Select keeps the selected chips interactive", async ({ page }) => {
  await page.goto("/docs/components/select");
  await chooseFramework(page, "HTML");
  const demo = page.locator('[data-component-preview="select-multiple"]');
  await demo.scrollIntoViewIfNeeded();
  const chips = demo.locator(".hui-select-value-chip");
  await expect(chips).toHaveText(["JavaScript", "TypeScript"]);
  await demo.getByRole("combobox").click();
  await demo.getByRole("option", { name: "Python", exact: true }).click();
  await expect(chips).toHaveText(["JavaScript", "TypeScript", "Python"]);
});

test("demo Code tabs highlight the selected framework's syntax", async ({ page }) => {
  await page.goto("/docs/components/button");
  for (const [framework, language] of [
    ["HTML", "html"], ["Vue", "vue"], ["Svelte", "svelte"], ["Angular", "ts"],
    ["Rails", "erb"], ["Django", "django"], ["WordPress", "html"], ["Webflow", "html"],
  ]) {
    await chooseFramework(page, framework);
    const demo = page.locator('[data-component-preview="button-demo"]');
    const codeTab = demo.getByRole("tab", { name: "Code", exact: true });
    await codeTab.click();
    const code = demo.locator(`[data-language="${language}"] pre code`);
    await expect(code).toContainText("hui-button");
    await expect(code.locator('span[style*="--shiki-light"][style*="--shiki-dark"]').first()).toBeVisible();
  }
});

test("shader playgrounds keep their controls and generate code for the selected framework", async ({ page }) => {
  await page.goto("/docs/shaders/light-rays");
  const demo = page.locator('[data-component-preview="light-rays-demo"]');
  await demo.scrollIntoViewIfNeeded();
  await chooseFramework(page, "HTML");
  const shader = demo.locator('hui-shader[name="light-rays"]');
  await shader.scrollIntoViewIfNeeded();
  await expect(shader.locator("canvas")).toBeVisible();
  const controls = demo.getByRole("region", { name: "Light Rays controls" });
  await expect(controls).toBeVisible();
  const speed = () => shader.evaluate((element) =>
    (element as HTMLElement & { options: { raysSpeed: number } }).options.raysSpeed);
  const initialSpeed = await speed();
  await controls.getByRole("slider", { name: "Ray speed", exact: true }).press("ArrowRight");
  await expect.poll(speed).toBeGreaterThan(initialSpeed);
  await demo.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(demo.locator("pre")).toContainText('<hui-shader name="light-rays"');
  await expect(demo.locator('[data-language="html"] pre span[style*="--shiki-light"]').first()).toBeVisible();
});

test("the HTML color picker mirrors its gradients with its sliders", async ({ page }) => {
  await page.goto("/docs/components/color-picker");
  await chooseFramework(page, "HTML");
  const demo = await revealPreview(page, "color-picker-demo");
  const picker = demo.locator("hui-color-picker-panel");
  const hue = picker.locator('[data-slot="color-picker-hue"] [data-slot="color-picker-slider-track"]');
  const alpha = picker.locator('[data-slot="color-picker-alpha-gradient"]');
  await expect(alpha).toBeVisible();
  await picker.evaluate(el => el.setAttribute("dir", "rtl"));
  for (const track of [hue, alpha]) await expect(track).toHaveCSS("background-image", /270deg|to left/);
  const thumb = picker.locator('[data-slot="color-picker-alpha"] [data-slot="color-picker-slider-thumb"]');
  const left = (await thumb.boundingBox())!.x;
  await picker.getByRole("slider", { name: "Alpha", exact: true }).press("Home");
  await expect.poll(async () => (await thumb.boundingBox())!.x).toBeGreaterThan(left + 100);
  await picker.evaluate(el => el.setAttribute("dir", "ltr"));
  for (const track of [hue, alpha]) await expect(track).toHaveCSS("background-image", /90deg|to right/);
});

test("Color Picker keeps its controls, geometry, and editing across framework selections", async ({ page }) => {
  await page.goto("/docs/components/color-picker");
  const demo = page.locator('[data-component-preview="color-picker-demo"]');
  await demo.scrollIntoViewIfNeeded();
  const control = demo.getByRole("textbox", { name: "Color value" });
  const geometry = async () => demo.locator('[data-slot="color-picker"]')
    .evaluate(picker => {
      const bounds = picker.getBoundingClientRect();
      return [...picker.querySelectorAll<HTMLInputElement>('input, [role="slider"], [role="combobox"]')]
        .filter(node => node.getBoundingClientRect().width > 1)
        .map(node => {
          const rect = node.getBoundingClientRect();
          const style = getComputedStyle(node);
          return [rect.x - bounds.x, rect.y - bounds.y, rect.width, rect.height, style.color, style.borderRadius];
        });
    });
  await expect(control).toHaveValue("#3E63DD");
  await page.evaluate(() => document.fonts.ready);
  const reactGeometry = await geometry();
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    await expect(control).toHaveValue("#3E63DD");
    await expect.poll(geometry, { message: framework }).toEqual(reactGeometry);
  }
  const controlled = page.locator('[data-component-preview="color-picker-controlled"]');
  await controlled.scrollIntoViewIfNeeded();
  const value = controlled.getByRole("textbox", { name: "Color value" });
  await value.fill("#101010");
  await value.press("Enter");
  await expect(controlled.locator("[data-color-summary]")).toContainText("#101010");

  const formats = page.locator('[data-component-preview="color-picker-formats"]');
  await formats.scrollIntoViewIfNeeded();
  await expect(formats.locator("dd").first()).toHaveText("#2E7D5B");
  await formats.getByRole("slider", { name: /hue/i }).press("Home");
  await expect(formats.locator("dd").first()).not.toHaveText("#2E7D5B");

  const popover = page.locator('[data-component-preview="color-picker-popover"]');
  await popover.scrollIntoViewIfNeeded();
  await popover.getByRole("button", { name: /Brand color/ }).click();
  await popover.getByRole("button", { name: "Forest" }).click();
  await expect(popover.getByRole("textbox", { name: "Color value" })).toHaveValue("#2E7D5B");
  await expect(popover.getByRole("button", { name: /Brand color/ })).toContainText("#2E7D5B");
});

test("Kanban matches the React board and publishes keyboard moves in the selected framework", async ({ page }) => {
  await page.goto("/docs/components/kanban-list");
  const board = page.locator('[data-component-preview="kanban-list-board"]');
  await board.scrollIntoViewIfNeeded();
  const geometry = async () => board.locator(".kanban-list__scroller").evaluate(element => {
    const { width, height } = element.getBoundingClientRect();
    return { width, height, scrollWidth: element.scrollWidth };
  });
  await expect(board.getByRole("button", { name: /Workspace permissions/ })).toBeVisible();
  const react = await geometry();
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    await expect(board.locator("hui-kanban-list").getByRole("button", { name: /Workspace permissions/ })).toBeVisible();
    await expect.poll(geometry, { message: framework }).toEqual(react);
  }
  const saved = page.locator('[data-component-preview="kanban-list-save-moves"]');
  await saved.scrollIntoViewIfNeeded();
  const summary = saved.getByText(/Saved order:/);
  await expect(summary).toContainText("Priya Shah (To call)");
  await saved.getByRole("button", { name: /Priya Shah/ }).press("ArrowRight");
  await expect(summary).toContainText("Priya Shah (Called)");
});

test("Calendar examples keep the React layout and controls in every framework", async ({ page }) => {
  await page.goto("/docs/components/calendar");
  const preview = (name: string) => page.locator(`[data-component-preview="calendar-${name}"]`);
  const demo = (name: string) => preview(name).locator(".rdp-root");
  const variants = ["demo", "multiple", "range", "disabled-dates", "dropdown"];
  const geometry = (name: string) => demo(name).evaluate(element => {
    const { width, height } = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      width, height, border: style.borderTopWidth, radius: style.borderTopLeftRadius,
      grids: Array.from(element.querySelectorAll("table"), grid => {
        const bounds = grid.getBoundingClientRect();
        const day = grid.querySelector("button");
        return {
          width: bounds.width, height: bounds.height,
          rows: grid.rows.length, days: grid.querySelectorAll("button").length,
          dayColor: day && getComputedStyle(day).color,
        };
      }),
    };
  });
  async function loadCalendars() {
    for (const variant of variants) {
      await preview(variant).scrollIntoViewIfNeeded();
      await expect(demo(variant)).toBeVisible();
    }
  }
  await loadCalendars();
  await expect(demo("range").locator("table")).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  const original = await Promise.all(variants.map(geometry));
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    await loadCalendars();
    await expect.poll(() => Promise.all(variants.map(geometry)), { message: framework }).toEqual(original);
  }

  const multiple = demo("multiple");
  await expect(multiple).toContainText("3 of 5 delivery days chosen.");
  await multiple.getByRole("button", { name: /June 8th/ }).click();
  await expect(multiple).toContainText("2 of 5 delivery days chosen.");

  const unavailable = demo("disabled-dates");
  await expect(unavailable.locator("button[disabled]").first()).toBeDisabled();
  await unavailable.locator("table button:not([disabled])").first().click();
  await expect(unavailable).toContainText("Appointment on ");

  const dropdown = demo("dropdown");
  const year = dropdown.getByRole("combobox", { name: /year/i });
  await year.click();
  await page.getByRole("option", { name: "1993" }).click();
  await expect(year).toContainText("1993");

  const popover = preview("popover");
  await popover.scrollIntoViewIfNeeded();
  await popover.getByRole("button", { name: /choose a date/i }).click();
  const delivery = popover.getByRole("dialog", { name: "Choose a delivery date" });
  await delivery.locator('td[data-today] button').click();
  await expect(delivery).toBeHidden();
  await expect(popover.getByRole("button", { name: /^Delivery date/ })).toHaveAccessibleName(/Delivery date \w+ \d+, \d{4}/);
});

test("Toast previews keep the React controls and notification layout across frameworks", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/docs/components/toast");
  const names = [
    "toast-demo", "toast-with-status", "toast-with-action", "toast-promise", "toast-loading",
    "toast-persistent", "toast-heights", "gooey-toast-demo", "gooey-toast-promise", "gooey-toast-with-button",
  ];
  const demo = (name: string) => page.locator(`[data-component-preview="${name}"] [data-slot="preview"]`);
  const triggerStyles = async (name: string) => {
    const preview = demo(name);
    await preview.scrollIntoViewIfNeeded();
    const controls = preview.locator("button");
    await expect(controls.first()).toBeVisible();
    return controls.evaluateAll(nodes => nodes.filter(node => node.getBoundingClientRect().width > 0).map(node => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return [node.textContent, rect.width, rect.height, style.color, style.backgroundColor, style.borderRadius];
    }));
  };
  const notification = page.locator('[data-slot="toast-viewport"] [data-position="bottom-right"]:not([data-starting-style]):not([data-ending-style])');
  const geometry = async () => {
    await demo("toast-demo").getByRole("button", { name: "Schedule meeting" }).click();
    await expect(notification).toContainText("Meeting scheduled");
    const rendered = await notification.evaluate(el => {
      const { width, height } = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return [width, height, style.color, style.backgroundColor, style.borderRadius, style.boxShadow];
    });
    await notification.hover();
    await notification.locator('[data-slot="toast-close"]').click();
    await expect(notification).toHaveCount(0);
    await page.mouse.move(5, 5);
    return rendered;
  };

  await page.evaluate(() => document.fonts.ready);
  const original = [];
  for (const name of names) original.push(await triggerStyles(name));
  const reactNotification = await geometry();
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    await page.mouse.move(5, 5);
    for (const [index, name] of names.entries()) {
      expect(await triggerStyles(name), `${framework} / ${name}`).toEqual(original[index]);
    }
    expect(await geometry(), framework).toEqual(reactNotification);
  }
});

test("Toast variants preserve actions, progress, promise results, and Gooey positioning", async ({ page }) => {
  await page.goto("/docs/components/toast");
  await chooseFramework(page, "Angular");
  const demo = (name: string) => page.locator(`[data-component-preview="${name}"]`);
  const toast = (title: string) => page.locator('[data-slot="toast-title"]').getByText(title, { exact: true });
  const clickDemo = async (name: string, button: string) => {
    await demo(name).scrollIntoViewIfNeeded();
    await demo(name).getByRole("button", { name: button, exact: true }).click();
  };

  for (const [button, title] of [
    ["Show success", "Changes saved"], ["Show error", "Invitation not sent"],
    ["Show information", "Component copied"], ["Show warning", "Session expires in 5 minutes"],
  ]) {
    await clickDemo("toast-with-status", button);
    await expect(toast(title)).toBeVisible();
  }

  await clickDemo("toast-with-action", "Archive invoice");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(toast("Invoice restored")).toBeVisible();

  await clickDemo("toast-promise", "Show failed request");
  await expect(toast("Loading report…")).toBeVisible();
  await expect(toast("Report not loaded")).toBeVisible();
  await clickDemo("toast-promise", "Load successfully");
  await expect(toast("Report loaded")).toBeVisible();

  await clickDemo("toast-loading", "Upload report");
  await expect(toast("Uploading report.pdf")).toBeVisible();
  await expect(page.locator('[data-slot="toast-description"]').getByText("1 of 2 parts sent", { exact: true })).toBeVisible();
  await expect(toast("Upload complete")).toBeVisible();

  await clickDemo("toast-persistent", "Show backup error");
  await expect(toast("Backup failed")).toBeVisible();

  for (const title of ["Comment added", "Export ready", "Seat limit reached"]) {
    await clickDemo("toast-heights", "Add a toast");
    await expect(toast(title)).toBeVisible();
  }

  await demo("gooey-toast-demo").scrollIntoViewIfNeeded();
  await demo("gooey-toast-demo").getByRole("combobox").click();
  await demo("gooey-toast-demo").getByRole("option", { name: "Top left" }).click();
  await clickDemo("gooey-toast-demo", "Success");
  const corner = page.locator('[data-gooey-viewport][data-position="top-left"] [data-gooey-toast]');
  await expect(corner).toContainText("Album published");
  await corner.hover();
  await corner.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(corner).toHaveCount(0);

  await clickDemo("gooey-toast-promise", "Publish album");
  const gooey = page.locator('[data-gooey-viewport][data-position="top-right"] [data-gooey-toast]');
  await expect(gooey.filter({ hasText: "Uploading photos" })).toHaveAttribute("data-state", "loading");
  await expect(gooey.filter({ hasText: "Album published" })).toHaveAttribute("data-state", "success");

  await clickDemo("gooey-toast-with-button", "Delete photo");
  const deleted = gooey.filter({ hasText: "Photo deleted" });
  await deleted.hover();
  await deleted.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(gooey.filter({ hasText: "Photo restored" })).toHaveAttribute("data-state", "success");

  await demo("gooey-toast-demo").getByRole("tab", { name: "Code", exact: true }).click();
  await expect(demo("gooey-toast-demo").locator("pre")).toContainText('import "honestui/elements/toast-panel";');
  await expect(demo("gooey-toast-demo").locator("pre")).toContainText('type ToastPosition');
});

for (const [family, examples] of [
  ["Combobox", [["multiple", "ben", "Ben Castillo"], ["grouped", "des", "Design"], ["form", "ri", "Riya Patel"], ["async", "ri", "Riya Patel"]]],
  ["Autocomplete", [["grouped", "", "Lisbon, Portugal"], ["limit", "", "Argentina"], ["form", "ber", "Berlin, Germany"], ["async", "ber", "Berlin, Germany"]]],
] as const) {
  test(`${family} secondary examples keep the React layout and popup in every framework`, async ({ page }) => {
    test.setTimeout(100_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const slug = family.toLowerCase();
    await page.goto(`/docs/components/${slug}`);
    await page.evaluate(() => document.fonts.ready);

    async function collect() {
      const measurements = [];
      for (const [example, query, expected] of examples) {
        const demo = page.locator(`[data-component-preview="${slug}-${example}"]`);
        await demo.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
        const input = demo.getByRole("combobox");
        await expect(input).toBeVisible();
        const geometry = (el: Element) => {
          const { width, height } = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return [width, height, style.padding, style.color, style.backgroundColor, style.fontSize, style.borderRadius];
        };
        const control = await input.evaluate(geometry);
        const chips = await demo.locator('[data-slot="combobox-chip"]').evaluateAll(nodes => nodes.map(el => {
          const { width, height } = el.getBoundingClientRect();
          return [el.textContent, width, height];
        }));

        if (query) await input.fill(query);
        else await input.click();
        const popup = page.locator(`[data-slot="${slug}-popup"]:visible:not([data-ending-style])`);
        await expect(popup.getByRole("option", { name: expected, exact: true })).toBeVisible();
        await expect(popup.locator('[role="option"][data-highlighted]')).toHaveCount(0);
        const menu = await popup.evaluate(geometry);
        const options = await popup.getByRole("option").allTextContents();
        measurements.push({ example, control, chips, menu, options });
        await input.press("Escape");
        await expect(popup).toBeHidden();
      }
      return measurements;
    }

    const original = await collect();
    for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
      await chooseFramework(page, framework);
      expect(await collect(), framework).toEqual(original);
    }
  });
}

test("Portable listbox examples keep limits, chips, validation, and async feedback interactive", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/docs/components/autocomplete");
  await chooseFramework(page, "Angular");
  const example = (name: string) => page.locator(`[data-component-preview="${name}"]`);
  const limit = example("autocomplete-limit");
  await limit.scrollIntoViewIfNeeded();
  const country = limit.getByRole("combobox", { name: "Destination country" });
  await country.click();
  await expect(limit.getByRole("option")).toHaveCount(5);
  await expect(limit.getByRole("status")).toHaveText("39 more. Keep typing to narrow the list.");
  await country.fill("den");
  await expect(limit.getByRole("option", { name: "Denmark" })).toBeVisible();
  await expect(limit.getByRole("status")).toBeHidden();
  await country.press("Escape");

  const async = example("autocomplete-async");
  await async.scrollIntoViewIfNeeded();
  const search = async.getByRole("combobox", { name: "Destination city" });
  await search.fill("error");
  await expect(async.getByText("Searching cities")).toBeVisible();
  await expect(async.getByText("Suggestions are unavailable. Keep typing to try again.")).toBeVisible();
  await search.fill("ber");
  await expect(async.getByRole("option", { name: "Berlin, Germany" })).toBeVisible();
  await search.press("ArrowDown");
  await search.press("Enter");
  await expect(search).toHaveValue("Berlin, Germany");

  const inline = example("autocomplete-inline");
  await inline.scrollIntoViewIfNeeded();
  const completion = inline.getByRole("combobox", { name: "Destination city" });
  await expect(completion).toHaveAttribute("aria-autocomplete", "both");
  await completion.fill("b");
  await completion.press("ArrowDown");
  await expect(completion).toHaveValue("Barcelona, Spain");
  await completion.press("ArrowDown");
  await expect(completion).toHaveValue("Berlin, Germany");
  await completion.press("Escape");
  await expect(completion).toHaveValue("b");

  const trip = example("autocomplete-form");
  await trip.scrollIntoViewIfNeeded();
  const city = trip.getByRole("combobox", { name: "Destination city" });
  const save = trip.getByRole("button", { name: "Save trip" });
  await save.click();
  await expect(city).toHaveAttribute("aria-invalid", "true");
  await expect(trip.getByText("Enter a destination city.")).toBeVisible();
  await expect(city).toBeFocused();
  await city.fill("Kyoto");
  await save.click();
  await expect(trip.getByRole("status")).toHaveText("Trip to Kyoto saved.");

  await page.goto("/docs/components/combobox");
  await expect(frameworkTrigger(page)).toHaveAttribute("data-framework", "angular");
  const grouped = example("combobox-grouped");
  await grouped.scrollIntoViewIfNeeded();
  await grouped.getByRole("button", { name: "Show options" }).click();
  const viewport = grouped.locator('[data-slot="scroll-area-viewport"]');
  await expect(viewport).toHaveAttribute("data-has-overflow-y", "");
  await grouped.getByRole("option", { name: "Docs", exact: true }).click();
  await expect(grouped.getByRole("combobox", { name: "Tag" })).toHaveValue("Docs");

  const multiple = example("combobox-multiple");
  await multiple.scrollIntoViewIfNeeded();
  const reviewers = multiple.getByRole("combobox", { name: "Reviewers" });
  await multiple.getByRole("button", { name: "Remove Amara Okafor" }).click();
  await expect(multiple.locator('[data-slot="combobox-chip"]')).toHaveCount(1);
  await reviewers.fill("ben");
  await multiple.getByRole("option", { name: "Ben Castillo" }).click();
  await expect(multiple.locator('[data-slot="combobox-chip"]')).toHaveText(["Riya Patel", "Ben Castillo"]);
  await reviewers.press("Escape");

  const form = example("combobox-form");
  await form.scrollIntoViewIfNeeded();
  const assignee = form.getByRole("combobox", { name: "Assignee" });
  const assign = form.getByRole("button", { name: "Assign issue" });
  await assign.click();
  await expect(form.getByText("Choose an assignee.")).toBeVisible();
  await expect(assignee).toHaveAttribute("aria-invalid", "true");
  await assignee.fill("ri");
  await form.getByRole("option", { name: "Riya Patel" }).click();
  await expect(form.getByText("Choose an assignee.")).toBeHidden();
  await assign.click();
  await expect(form.getByRole("status")).toHaveText("Issue assigned to Riya Patel.");
});

for (const [family, examples] of [
  ["form", ["newsletter", "profile-card", "server-error", "zod"]],
  ["checkbox", ["form", "group-form", "group-parent", "group-nested-parent"]],
] as const) {
  test(`${family} secondary previews keep the React control styles in every framework`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/docs/components/${family}`);
    await page.evaluate(() => document.fonts.ready);

    async function measure(framework: string) {
      const measured = [];
      for (const name of examples) {
        const preview = page.locator(`[data-component-preview="${family}-${name}"] [data-slot="preview"]`);
        await preview.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
        const content = framework === "react" ? preview : preview.locator(`[data-framework-preview="${framework}"]`);
        const parts = content.locator('input:not([type="checkbox"]), [data-slot="button"], [data-slot="label"], [data-slot="field-label"], [data-slot="fieldset-legend"], [data-slot="checkbox"]');
        await expect(parts.first()).toBeAttached();
        measured.push(await parts.evaluateAll(elements => elements.flatMap(element => {
          const { width, height } = element.getBoundingClientRect();
          if (!width || !height) return [];
          const style = getComputedStyle(element);
          const text = element instanceof HTMLInputElement ? element.value : element.textContent?.trim();
          return [[element.getAttribute("data-slot"), text, width, height, style.color, style.backgroundColor, style.borderColor, style.fontSize, style.borderRadius]];
        })));
      }
      return measured;
    }

    const react = await measure("react");
    for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
      await chooseFramework(page, framework);
      expect(await measure(framework.toLowerCase()), framework).toEqual(react);
    }
  });
}

test("Portable forms preserve validation, pending feedback, and submitted values", async ({ page }) => {
  await page.goto("/docs/components/form");
  await chooseFramework(page, "Svelte");
  const example = (name: string) => page.locator(`[data-component-preview="form-${name}"]`);

  const newsletter = example("newsletter");
  await newsletter.scrollIntoViewIfNeeded();
  const email = newsletter.getByRole("textbox", { name: "Email address" });
  const subscribe = newsletter.getByRole("button", { name: "Subscribe" });
  await email.fill("invalid");
  await subscribe.click();
  await expect(newsletter.getByRole("status")).toHaveText("One short email each Friday.");
  await email.fill("ada@example.com");
  await subscribe.click();
  await expect(newsletter.getByRole("status")).toHaveText("Subscribed ada@example.com.");

  const profile = example("profile-card");
  await profile.scrollIntoViewIfNeeded();
  await expect(profile.getByRole("group", { name: "Your name" })).toBeVisible();
  await profile.getByRole("textbox", { name: "First name" }).fill("Ada");
  await profile.getByText("Weekly digest", { exact: true }).click();
  await profile.getByRole("button", { name: "Save profile" }).click();
  await expect(profile.getByRole("status")).toHaveText("Saved Ada Rivera with 2 email types.");

  const schema = example("zod");
  await schema.scrollIntoViewIfNeeded();
  const name = schema.getByRole("textbox", { name: "Name", exact: true });
  const age = schema.getByRole("textbox", { name: "Age", exact: true });
  const save = schema.getByRole("button", { name: "Save details" });
  await save.click();
  await expect(schema.getByText("Enter your name.")).toBeVisible();
  await expect(schema.getByText("Enter an age above zero.")).toBeVisible();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await name.fill("Ada");
  await age.fill("no");
  await save.click();
  await expect(schema.getByText("Enter your age as a number.")).toBeVisible();
  await age.fill("36");
  await save.click();
  await expect(schema.getByText("Details saved.")).toBeVisible();

  const server = example("server-error");
  await server.scrollIntoViewIfNeeded();
  const username = server.getByRole("textbox", { name: "Username" });
  const reserve = server.getByRole("button", { name: "Reserve username" });
  await username.fill("admin");
  await reserve.click();
  await expect(reserve).toBeDisabled();
  await expect(reserve.locator("[data-form-spinner] svg")).toBeVisible();
  await expect(server.getByText("admin is already taken. Try another one.")).toBeVisible();
  await expect(username).toHaveValue("admin");
  await expect(username).toHaveAttribute("aria-invalid", "true");
  await username.fill("ada");
  await expect(server.getByText("admin is already taken. Try another one.")).toBeHidden();
  await reserve.click();
  await expect(server.getByText("Reserved ada.")).toBeVisible();
});

test("Portable checkbox forms and grouped parents preserve validation and mixed states", async ({ page }) => {
  await page.goto("/docs/components/checkbox");
  await chooseFramework(page, "Vue");
  const example = (name: string) => page.locator(`[data-component-preview="checkbox-${name}"]`);

  const terms = example("form");
  await terms.scrollIntoViewIfNeeded();
  const accepted = terms.getByRole("checkbox", { name: "I accept the terms of service" });
  const create = terms.getByRole("button", { name: "Create account" });
  await create.click();
  await expect(terms.getByText("Accept the terms to create an account.")).toBeVisible();
  await expect(accepted).toHaveAttribute("aria-invalid", "true");
  await expect(accepted).toBeFocused();
  await accepted.press("Space");
  await expect(terms.getByText("Accept the terms to create an account.")).toBeHidden();
  await create.click();
  await expect(terms.getByRole("status")).toHaveText("Account created.");

  const group = example("group-form");
  await group.scrollIntoViewIfNeeded();
  const comments = group.getByRole("checkbox", { name: "Comments" });
  const mentions = group.getByRole("checkbox", { name: "Mentions" });
  await expect(comments).toBeChecked();
  await mentions.press("Space");
  await group.getByRole("button", { name: "Save choices" }).click();
  await expect(group.getByRole("status")).toHaveText("Saved: comments, mentions.");
  await group.locator("form").evaluate(el => { if (el instanceof HTMLFormElement) el.reset(); });
  await expect(comments).toBeChecked();
  await expect(mentions).not.toBeChecked();

  const parent = example("group-parent");
  await parent.scrollIntoViewIfNeeded();
  const allEmails = parent.getByRole("checkbox", { name: "All emails" });
  await parent.getByRole("checkbox", { name: "Comments" }).press("Space");
  await expect(allEmails).toHaveJSProperty("indeterminate", true);
  await allEmails.press("Space");
  await expect(parent.getByRole("checkbox", { name: "Weekly summary" })).toBeChecked();
  await expect(allEmails).toBeChecked();

  const nested = example("group-nested-parent");
  await nested.scrollIntoViewIfNeeded();
  const permissions = nested.getByRole("checkbox", { name: "All permissions" });
  const manage = nested.getByRole("checkbox", { name: "Manage people" });
  const invite = nested.getByRole("checkbox", { name: "Invite people" });
  const remove = nested.getByRole("checkbox", { name: "Remove people" });
  await invite.press("Space");
  await expect(manage).toHaveJSProperty("indeterminate", true);
  await expect(permissions).toHaveJSProperty("indeterminate", true);
  await permissions.press("Space");
  await expect(manage).toBeChecked();
  await expect(permissions).toBeChecked();
  await expect(remove).toBeChecked();
  await permissions.press("Space");
  await expect(manage).not.toBeChecked();
  await expect(permissions).not.toBeChecked();
  await expect(invite).not.toBeChecked();
});

test("Alert previews match the React icons, colors, and layout through state changes", async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/alert");
  await page.evaluate(() => document.fonts.ready);

  async function preview(name: string, framework: string) {
    const demo = page.locator(`[data-component-preview="${name}"] [data-slot="preview"]`);
    await demo.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    return framework === "react" ? demo : demo.locator(`[data-framework-preview="${framework}"]`);
  }

  async function measure(block: ReturnType<Page["locator"]>) {
    const alert = block.getByRole("alert");
    await expect(alert).toBeVisible();
    return alert.evaluate(element => {
      const origin = element.getBoundingClientRect();
      const data = (part: Element) => {
        const { x, y, width, height } = part.getBoundingClientRect();
        const style = getComputedStyle(part);
        return {
          text: part instanceof HTMLElement ? part.innerText.trim() : [...part.querySelectorAll("path")].map(path => path.getAttribute("d")),
          bounds: [x - origin.x, y - origin.y, width, height],
          color: style.color,
          background: style.backgroundColor,
          border: style.borderColor,
        };
      };
      const parts = element.querySelectorAll(':scope > svg:not([hidden]), [data-slot="alert-title"], [data-slot="alert-description"], button:not([hidden])');
      return { surface: data(element), parts: Array.from(parts, data) };
    });
  }

  async function compareStates(framework: string) {
    const states = [];
    const security = await preview("alert-with-icon-action", framework);
    states.push(await measure(security));
    await security.getByRole("button", { name: "Later" }).click();
    states.push(await measure(security));
    await security.getByRole("button", { name: "Review setup" }).click();
    await security.getByRole("button", { name: "Turn on" }).click();
    states.push(await measure(security));
    await security.getByRole("button", { name: "Reset example" }).click();

    const webhook = await preview("alert-error", framework);
    const endpoint = webhook.getByRole("textbox", { name: "Endpoint URL" });
    await expect(endpoint).toHaveAttribute("aria-invalid", "true");
    states.push(await measure(webhook));
    await endpoint.fill("https://example.com/webhook");
    await webhook.getByRole("button", { name: "Test connection" }).click();
    await expect(webhook.getByRole("alert")).toContainText("Webhook connected");
    states.push(await measure(webhook));

    const profile = await preview("alert-success", framework);
    states.push(await measure(profile));
    await profile.getByRole("button", { name: "Edit profile" }).click();
    await expect(profile.getByRole("alert")).toBeHidden();
    await profile.getByRole("textbox", { name: "Display name" }).fill("Ada Morgan");
    await profile.getByRole("button", { name: "Save changes" }).click();
    states.push(await measure(profile));
    return states;
  }

  const react = await compareStates("react");
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    expect(await compareStates(framework.toLowerCase()), framework).toEqual(react);
  }
});

for (const [guide, examples] of [
  ["alert-dialog", [
    ["alert-dialog-async", "Remove Dana from the workspace", "Remove Dana Okafor?", "Keep Dana"],
    ["alert-dialog-type-to-confirm", "Delete project", "Delete customer-portal?", "Keep project"],
  ]],
  ["dialog", [
    ["dialog-form-submit", "Invite member", "Invite member", "Cancel"],
    ["dialog-from-menu", "Workspace", "Rename workspace", "Cancel"],
    ["dialog-close-confirmation", "Compose", "New message", "Discard"],
  ]],
] as const) {
  test(`${guide} previews match React's open placement, styling, and focus`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/docs/components/${guide}`);
    await page.evaluate(() => document.fonts.ready);

    async function measure() {
      const result = [];
      const style = (el: Element) => {
        const rect = el.getBoundingClientRect();
        const computed = getComputedStyle(el);
        const focus = el.ownerDocument.activeElement;
        return [
          rect.x, rect.y, rect.width, rect.height, computed.backgroundColor, computed.borderTopWidth,
          computed.borderRadius, computed.boxShadow, focus?.tagName, focus?.getAttribute("placeholder"),
          focus?.getAttribute("aria-label"),
        ];
      };
      for (const [demo, trigger, label, close] of examples) {
        const preview = page.locator(`[data-component-preview="${demo}"]`);
        await preview.scrollIntoViewIfNeeded();
        await preview.getByRole("button", { name: trigger, exact: true }).click();
        if (demo === "dialog-from-menu") {
          await page.getByRole("menuitem", { name: "Rename workspace…" }).click();
        }
        const popup = page.locator(`[data-slot="${guide}-popup"]:visible`).filter({ hasText: label });
        await expect(popup).toHaveCSS("opacity", "1");
        result.push(await popup.evaluate(style));
        if (demo === "dialog-close-confirmation") {
          await popup.getByRole("textbox", { name: "Message" }).fill("Draft");
          await popup.getByRole("button", { name: "Cancel" }).click();
          const nested = page.locator('[data-slot="alert-dialog-popup"]:visible').filter({ hasText: "Discard this message?" });
          await expect(nested).toHaveCSS("opacity", "1");
          await expect.poll(() => nested.evaluate(el =>
            el instanceof HTMLElement && el.getBoundingClientRect().width === el.offsetWidth
          )).toBe(true);
          result.push(await nested.evaluate(style), await popup.evaluate(style));
          const backdrops = page.locator(':is([data-slot="dialog-backdrop"], [data-slot="alert-dialog-backdrop"], .hui-dialog-backdrop, .hui-alert-dialog-backdrop):visible');
          await expect(backdrops).toHaveCount(1);
          result.push(await backdrops.evaluate(el => [
            getComputedStyle(el).backgroundColor, getComputedStyle(el).backdropFilter,
          ]));
          await nested.getByRole("button", { name: close }).click();
        } else {
          await popup.getByRole("button", { name: close, exact: true }).click();
        }
        await expect(popup).toBeHidden();
      }
      return result;
    }

    const react = await measure();
    for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
      await chooseFramework(page, framework);
      expect(await measure(), framework).toEqual(react);
    }
  });
}

test("Portable dialogs guard pending requests, typed confirmation, and unsent drafts", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/docs/components/alert-dialog");
  await chooseFramework(page, "Vue");
  const demo = (name: string) => page.locator(`[data-component-preview="${name}"]`);

  const asyncRemove = demo("alert-dialog-async");
  await asyncRemove.scrollIntoViewIfNeeded();
  await asyncRemove.getByRole("button", { name: "Remove Dana from the workspace" }).click();
  const remove = page.getByRole("alertdialog", { name: "Remove Dana Okafor?" });
  const removeButton = remove.getByRole("button", { name: "Remove Dana", exact: true });
  await removeButton.click();
  await expect(removeButton).toBeDisabled();
  await expect(removeButton.locator("[data-form-spinner] svg")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(remove).toBeVisible();
  await expect(remove.getByText("Dana was not removed. Try again.")).toBeVisible();
  await removeButton.click();
  await expect(remove).toBeHidden();
  await expect(asyncRemove.getByRole("status")).toHaveText("Dana was removed.");

  const confirmation = demo("alert-dialog-type-to-confirm");
  await confirmation.scrollIntoViewIfNeeded();
  const openConfirm = confirmation.getByRole("button", { name: "Delete project", exact: true });
  await openConfirm.click();
  const project = page.getByRole("alertdialog", { name: "Delete customer-portal?" });
  const confirmationInput = project.getByRole("textbox", { name: "Type customer-portal to confirm" });
  const removeProject = project.getByRole("button", { name: "Delete project" });
  await expect(removeProject).toBeDisabled();
  await confirmationInput.fill("customer-portal");
  await expect(removeProject).toBeEnabled();
  await project.getByRole("button", { name: "Keep project" }).click();
  await expect(project).toBeHidden();
  await openConfirm.click();
  await expect(confirmationInput).toHaveValue("");
  await confirmationInput.fill("customer-portal");
  await removeProject.click();
  await expect(confirmation.getByRole("status")).toHaveText("customer-portal was deleted.");

  await page.goto("/docs/components/dialog");
  await expect(frameworkTrigger(page)).toHaveAttribute("data-framework", "vue");
  const invite = demo("dialog-form-submit");
  await invite.scrollIntoViewIfNeeded();
  await invite.getByRole("button", { name: "Invite member" }).click();
  const invitation = page.getByRole("dialog", { name: "Invite member" });
  await invitation.getByRole("textbox", { name: "Email address" }).fill("ada@example.com");
  const send = invitation.getByRole("button", { name: "Send invite" });
  await send.click();
  await expect(send).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(invitation).toBeVisible();
  await expect(invite.getByRole("status")).toHaveText("Invitation sent to ada@example.com.");

  const compose = demo("dialog-close-confirmation");
  await compose.scrollIntoViewIfNeeded();
  await compose.getByRole("button", { name: "Compose" }).click();
  const message = page.getByRole("dialog", { name: "New message" });
  await message.getByRole("textbox", { name: "Message" }).fill("Unsaved text");
  await message.getByRole("button", { name: "Cancel" }).click();
  const discard = page.getByRole("alertdialog", { name: "Discard this message?" });
  await discard.getByRole("button", { name: "Keep writing" }).click();
  await expect(discard).toBeHidden();
  await expect(message.getByRole("textbox", { name: "Message" })).toHaveValue("Unsaved text");
  await page.keyboard.press("Escape");
  await discard.getByRole("button", { name: "Discard" }).click();
  await expect(message).toBeHidden();
  await compose.getByRole("button", { name: "Compose" }).click();
  await expect(message.getByRole("textbox", { name: "Message" })).toHaveValue("");
});

for (const width of [390, 1280]) {
  test(`Pagination previews match React through navigation at ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 950 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/pagination");
    await page.evaluate(() => document.fonts.ready);

    async function compareStates(framework: string) {
      const states = [];
      for (const name of ["compact", "mini", "results"]) {
        const demo = page.locator(`[data-component-preview="pagination-${name}"] [data-slot="preview"]`);
        await demo.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
        const content = framework === "react" ? demo : demo.locator(`[data-framework-preview="${framework}"]`);
        const nav = content.getByRole("navigation");
        const metrics = () => content.locator('nav a, [aria-live="polite"]').evaluateAll(elements =>
          elements.flatMap(element => {
            const { width, height } = element.getBoundingClientRect();
            if (!width || !height) return [];
            const style = getComputedStyle(element);
            return [[element.textContent?.trim(), width, height, style.color, style.backgroundColor,
              style.borderRadius, element.getAttribute("aria-current"), element.getAttribute("aria-disabled")]];
          })
        );
        await expect(nav).toBeVisible();
        await page.mouse.move(0, 0);
        states.push(await metrics());
        if (name === "compact") {
          const fourth = nav.getByRole("link", { name: "Page 4", exact: true });
          await fourth.click();
          await expect(fourth).toHaveAttribute("aria-current", "page");
        } else {
          const next = nav.getByRole("link", { name: "Go to next page" });
          await next.click();
          await page.mouse.move(0, 0);
          states.push(await metrics());
          await next.click();
          if (name === "mini") {
            await expect(content.locator("[data-pagination-current]")).toHaveText("3");
            await expect(next).toBeHidden();
          } else {
            await expect(next).toBeVisible();
            await expect(next).toBeDisabled();
            await expect(next).not.toHaveAttribute("href");
          }
          const summary = name === "mini" ? "New billing page" : "Showing 7 to 7 of 7";
          await expect(content.getByText(summary, { exact: true })).toBeVisible();
          if (name === "results") await expect(content.getByText("INV-1042, Signal House")).toBeVisible();
          await page.mouse.move(0, 0);
          states.push(await metrics());
          await nav.getByRole("link", { name: "Go to previous page" }).click();
        }
        await page.mouse.move(0, 0);
        states.push(await metrics());
      }
      return states;
    }

    const react = await compareStates("react");
    for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
      await chooseFramework(page, framework);
      expect(await compareStates(framework.toLowerCase()), framework).toEqual(react);
    }
  });
}

test("OTP Field previews match React slot sizes, groups, and masking in every framework", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/otp-field");
  await page.evaluate(() => document.fonts.ready);

  async function measure(framework: string) {
    const states = [];
    for (const name of ["grouped", "states", "alphanumeric", "auto-verify", "invalid"]) {
      const demo = page.locator(`[data-component-preview="otp-field-${name}"] [data-slot="preview"]`);
      await demo.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
      const content = framework === "react" ? demo : demo.locator(`[data-framework-preview="${framework}"]`);
      const parts = content.locator('[data-slot="otp-field-input"], [data-slot="otp-field-separator"]');
      await expect(parts.first()).toBeVisible();
      states.push(await parts.evaluateAll(elements => elements.map(el => {
        const { width, height } = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return [width, height, style.color, style.backgroundColor, style.borderColor, style.borderRadius,
          style.fontSize, el instanceof HTMLInputElement ? [el.type, el.value, el.disabled, el.readOnly] : el.children.length,
        ];
      })));
    }
    return states;
  }

  const react = await measure("react");
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    expect(await measure(framework.toLowerCase()), framework).toEqual(react);
  }
});

test("Portable OTP examples normalize recovery codes, verify on completion, and submit the full masked code", async ({ page }) => {
  await page.goto("/docs/components/otp-field");
  await chooseFramework(page, "Angular");
  const example = (name: string) => page.locator(`[data-component-preview="otp-field-${name}"]`);
  const recovery = example("alphanumeric");
  await recovery.scrollIntoViewIfNeeded();
  await recovery.getByLabel("Recovery code", { exact: true }).fill("ab12c3d4");
  await expect(recovery.getByText("Ready to verify AB12-C3D4.")).toBeVisible();
  await expect(recovery.getByRole("textbox", { name: "Character 8 of 8" })).toHaveValue("4");

  const auto = example("auto-verify");
  await auto.scrollIntoViewIfNeeded();
  const code = auto.getByLabel("Sign-in code", { exact: true });
  await code.fill("642135");
  await expect(auto.getByText("Checking your code")).toBeVisible();
  await expect(code).toHaveAttribute("readonly", "");
  await expect(auto.getByText("Code accepted. You’re signed in.")).toBeVisible();

  const invalid = example("invalid");
  await invalid.scrollIntoViewIfNeeded();
  const mask = invalid.locator('input[type="password"]').first();
  const verify = invalid.getByRole("button", { name: "Verify" });
  await expect(mask).toHaveAttribute("aria-invalid", "true");
  await verify.click();
  await expect(invalid.getByText("That code didn’t match. Check the latest email and try again.")).toBeVisible();
  await mask.fill("246810");
  await expect(invalid.getByText("That code didn’t match. Check the latest email and try again.")).toBeHidden();
  await verify.click();
  await expect(invalid.getByText("Code verified. You’re signed in.")).toBeVisible();
});

test("Slider previews match React's tracks, values, and number field in every framework", async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/slider");
  await page.evaluate(() => document.fonts.ready);

  async function measure(framework: string) {
    const states = [];
    for (const name of ["commit", "with-number-field", "form"]) {
      const demo = page.locator(`[data-component-preview="slider-${name}"] [data-slot="preview"]`);
      await demo.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
      const content = framework === "react" ? demo : demo.locator(`[data-framework-preview="${framework}"]`);
      await expect(content.getByRole("slider")).toBeAttached();
      const parts = content.locator(':is([data-slot="slider-track"], .hui-slider-track, [data-slot="slider-indicator"], .hui-slider-indicator, [data-slot="slider-thumb-visual"], .hui-slider-thumb-visual, [data-slot="number-field-input"], [data-slot="slider-value"])');
      states.push(await parts.evaluateAll(elements => elements.map(el => {
        const { width, height } = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return [width, height, style.color, style.backgroundColor, style.borderColor, style.borderRadius,
          el instanceof HTMLInputElement ? el.value : el.textContent];
      })));
    }
    return states;
  }

  const react = await measure("react");
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    expect(await measure(framework.toLowerCase()), framework).toEqual(react);
  }
});

test("Portable sliders commit on release, synchronize the number field, and submit a value", async ({ page }) => {
  await page.goto("/docs/components/slider");
  await chooseFramework(page, "Svelte");
  const example = (name: string) => page.locator(`[data-component-preview="slider-${name}"]`);

  const commit = example("commit");
  await commit.scrollIntoViewIfNeeded();
  const track = commit.locator(".hui-slider-track");
  await expect(track).toBeVisible();
  const bounds = await track.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) throw new Error("The slider track has no bounds");
  await page.mouse.move(bounds.x + bounds.width * (35 / 55), bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(commit.getByText("40 min", { exact: true })).toBeVisible();
  await expect(commit.locator('p[role="status"]')).toHaveText("Saved: 30 minutes");
  await page.mouse.up();
  await expect(commit.locator('p[role="status"]')).toHaveText("Saved: 40 minutes");

  const width = example("with-number-field");
  await width.scrollIntoViewIfNeeded();
  const slider = width.getByRole("slider", { name: "Panel width" });
  const number = width.getByRole("spinbutton", { name: "Panel width in pixels" });
  await slider.press("ArrowRight");
  await expect(number).toHaveValue("321");
  await number.fill("410");
  await expect(slider).toHaveValue("410");
  await width.getByRole("button", { name: "Increase" }).click();
  await expect(slider).toHaveValue("411");

  const form = example("form");
  await form.scrollIntoViewIfNeeded();
  await form.getByRole("slider", { name: "Volume" }).press("ArrowRight");
  await form.getByRole("button", { name: "Save volume" }).click();
  await expect(form.locator('p[role="status"]')).toHaveText("Volume saved at 41.");
});

test("Controlled tabs and toggles preserve their selections in portable previews", async ({ page }) => {
  const preview = async (name: string) => {
    const frame = page.locator(`[data-component-preview="${name}"] [data-slot="preview"]`);
    await frame.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
    return frame;
  };

  await page.goto("/docs/components/tabs");
  await chooseFramework(page, "Vue");
  const tabs = await preview("tabs-controlled");
  await tabs.getByRole("button", { name: "Review invoices" }).click();
  await expect(tabs.getByRole("tab", { name: "Invoices" })).toHaveAttribute("aria-selected", "true");
  await expect(tabs.getByText("INV-1044, $96.50, due Feb 20")).toBeVisible();

  await page.goto("/docs/components/toggle");
  await expect(page.locator('article[data-docs-framework="vue"]')).toBeAttached();
  const view = await preview("toggle-view-mode");
  const list = view.getByRole("button", { name: "List", exact: true });
  await list.click();
  await expect(view.locator("ul")).not.toHaveClass(/grid-cols-2/);
  await list.click();
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await view.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(view.locator("ul")).toHaveClass(/grid-cols-2/);

  const filters = await preview("toggle-group-multiple");
  await filters.getByRole("button", { name: "Open", exact: true }).click();
  await expect(filters.getByRole("status")).toHaveText("Showing 1 of 3 statuses");
  await filters.getByRole("button", { name: "In review", exact: true }).click();
  await expect(filters.getByRole("status")).toHaveText("Showing every task");
});

test("Portable textarea examples count characters and validate the message field", async ({ page }) => {
  await page.goto("/docs/components/textarea");
  await chooseFramework(page, "Angular");

  const counter = page.locator('[data-component-preview="textarea-counter"] [data-slot="preview"]');
  await counter.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await counter.getByRole("textbox", { name: "Bio" }).fill("ABC");
  await expect(counter.getByText("157 characters left")).toBeVisible();

  const form = page.locator('[data-component-preview="textarea-form"] [data-slot="preview"]');
  await form.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  const field = form.getByRole("textbox", { name: "Message" });
  const submit = form.getByRole("button", { name: "Send message" });
  await submit.click();
  await expect(form.getByText("Write a message before you send.")).toBeVisible();
  await expect(field).toBeFocused();
  await field.fill("Hello");
  await expect(form.getByText("Write a message before you send.")).toBeHidden();
  await submit.click();
  await expect(form.getByRole("status")).toHaveText("Message sent (5 characters).");
});

test("The document toolbar keeps its borderless controls when switching frameworks", async ({ page }) => {
  await page.goto("/docs/components/toolbar");
  await page.evaluate(() => document.fonts.ready);
  const toolbar = page.locator('[data-component-preview="toolbar-demo"]').getByRole("toolbar", { name: "Document" });
  const measure = async () => {
    await expect(toolbar).toBeVisible();
    return toolbar.locator('input[type="search"], [role="combobox"]').evaluateAll(controls => controls.map(control => {
      const style = getComputedStyle(control);
      return [control.getBoundingClientRect().width, style.borderWidth, style.boxShadow];
    }));
  };
  const react = await measure();
  expect(react).toHaveLength(2);
  for (const framework of ["HTML", "Vue", "Svelte", "Angular", "Rails", "Django", "WordPress", "Webflow"]) {
    await chooseFramework(page, framework);
    await expect.poll(measure, { message: framework }).toEqual(react);
  }
  const font = toolbar.getByRole("combobox", { name: "Font" });
  await font.click();
  await page.getByRole("option", { name: "Arial", exact: true }).click();
  await expect(font).toHaveText("Arial");
});

async function revealPreview(page: Page, name: string) {
  const frame = page.locator(`[data-component-preview="${name}"] [data-slot="preview"]`);
  await frame.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  return frame;
}

test("Portable button and spinner demos finish their save actions and reset forms", async ({ page }) => {
  await page.goto("/docs/components/button");
  await chooseFramework(page, "Vue");

  const asyncButton = await revealPreview(page, "button-async-action");
  const save = asyncButton.getByRole("button", { name: "Save changes" });
  const fill = await save.evaluate(el => getComputedStyle(el).backgroundColor);
  await save.press("Enter");
  await expect(save).toBeDisabled();
  await expect(save).toBeFocused();
  await expect(save).toHaveCSS("background-color", fill);
  await page.keyboard.press("Enter");
  await expect(asyncButton.getByText("Saving…", { exact: true })).toBeVisible();
  await expect(asyncButton.getByText("Changes saved.", { exact: true })).toBeVisible();
  await expect(save).toBeEnabled();

  const form = await revealPreview(page, "button-form-submit");
  const name = form.getByRole("textbox", { name: "Display name" });
  await name.fill("Ada Lovelace");
  await name.press("Enter");
  await expect(form.getByText("Created profile for Ada Lovelace.")).toBeVisible();
  await form.getByRole("button", { name: "Cancel" }).click();
  await expect(name).toHaveValue("");
  await expect(form.getByText("Submit with the button or by pressing Enter in the field.")).toBeVisible();

  await page.goto("/docs/components/spinner");
  await expect(page.locator('article[data-docs-framework="vue"]')).toBeAttached();
  const spinner = await revealPreview(page, "spinner-button");
  const saveChanges = spinner.getByRole("button", { name: "Save changes" });
  const restWidth = (await saveChanges.boundingBox())!.width;
  await saveChanges.press("Enter");
  const saving = spinner.getByRole("button", { name: "Saving changes…" });
  await expect(saving).toBeDisabled();
  await expect(saving).toBeFocused();
  expect((await saving.boundingBox())!.width).toBe(restWidth);
  await expect(spinner.getByText("All changes saved.")).toBeVisible();
});

test("Portable card and accordion demos update their visible content and status", async ({ page }) => {
  await page.goto("/docs/components/card");
  await chooseFramework(page, "Svelte");
  const card = await revealPreview(page, "card-loading");
  await expect(card.getByRole("status")).toHaveText("Loading storage");
  await card.getByRole("button", { name: "Show data" }).click();
  await expect(card.getByText("8.4 GB")).toBeVisible();
  await expect(card.locator('[data-slot="card"]')).toHaveAttribute("aria-busy", "false");
  await card.getByRole("button", { name: "Show loading" }).click();
  await expect(card.getByRole("status")).toHaveText("Loading storage");

  await page.goto("/docs/components/accordion");
  await expect(page.locator('article[data-docs-framework="svelte"]')).toBeAttached();
  const accordion = await revealPreview(page, "accordion-controlled");
  await expect(accordion.getByText("1 of 3 open")).toBeVisible();
  await accordion.getByRole("button", { name: "Open all" }).click();
  await expect(accordion.locator('button[aria-expanded="true"]')).toHaveCount(3);
  await expect(accordion.getByText("3 of 3 open")).toBeVisible();
  await accordion.getByRole("button", { name: "Close all" }).click();
  await expect(accordion.locator('button[aria-expanded="true"]')).toHaveCount(0);
  await accordion.getByRole("button", { name: "Can I get a refund?" }).click();
  await expect(accordion.getByText("1 of 3 open")).toBeVisible();
});

test("Portable invite, filter, and switch demos keep the React flow", async ({ page }) => {

  await page.goto("/docs/components/empty");
  await chooseFramework(page, "Angular");
  const invoices = await revealPreview(page, "empty-filtered-results");
  await expect(invoices.getByText("No refunded invoices")).toBeVisible();
  await invoices.getByRole("button", { name: "Show all invoices" }).click();
  await expect(invoices.getByRole("button", { name: "All", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(invoices.getByRole("row")).toHaveCount(4);
  await invoices.getByRole("button", { name: "Paid", exact: true }).click();
  await expect(invoices.getByRole("row")).toHaveCount(3);
  await invoices.getByRole("button", { name: "Refunded", exact: true }).click();
  await expect(invoices.getByText("No refunded invoices")).toBeVisible();

  const invite = await revealPreview(page, "empty-invite-team");
  await invite.getByRole("textbox", { name: "Teammate's email" }).fill("ada@example.com");
  await invite.getByRole("button", { name: "Invite" }).click();
  await expect(invite.getByRole("status")).toHaveText("Invitation sent to ada@example.com.");

  await page.goto("/docs/components/input");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const input = await revealPreview(page, "input-with-button");
  await input.getByRole("textbox", { name: "Invite a teammate" }).fill("ada@example.com");
  await input.getByRole("button", { name: "Invite" }).click();
  await expect(input.getByRole("status")).toHaveText("Invitation sent to ada@example.com.");

  await page.goto("/docs/components/switch");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const preference = await revealPreview(page, "switch-form");
  const marketing = preference.getByRole("switch", { name: "Marketing emails" });
  await expect(marketing).toBeChecked();
  const save = preference.getByRole("button", { name: "Save preference" });
  await save.click();
  await expect(preference.getByRole("status")).toHaveText("Saved. Marketing emails are on.");
  await marketing.press("Space");
  await expect(marketing).not.toBeChecked();
  await save.click();
  await expect(preference.getByRole("status")).toHaveText("Saved. Marketing emails are off.");
});

test("Chart previews preserve intrinsic Bar List placement and formatted Gauge labels", async ({ page }) => {
  await page.goto("/docs/charts/bar-list/static");
  await page.evaluate(() => document.fonts.ready);
  const preview = await revealPreview(page, "ex-echarts-bar-list");
  const offset = async () => {
    const title = preview.getByText("Page", { exact: true });
    await expect(title).toBeVisible();
    return title.evaluate(element => {
      const frame = element.closest('[data-slot="preview"]')!;
      return element.getBoundingClientRect().y - frame.getBoundingClientRect().y;
    });
  };
  const react = await offset();
  await chooseFramework(page, "HTML");
  await expect.poll(offset).toBe(react);

  await page.goto("/docs/charts/gauge-chart/static");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const gauge = await revealPreview(page, "ex-echarts-gauge-chart");
  await expect(gauge.getByText("72%", { exact: true })).toBeVisible();
});

test("Chart legend and row selections update their surrounding documentation examples", async ({ page }) => {
  await page.goto("/docs/charts/line-chart/static");
  await chooseFramework(page, "Angular");
  const line = await revealPreview(page, "ex-selection-echarts-line-chart");
  const online = line.getByRole("button", { name: "Online orders" });
  await online.click();
  await expect(line.getByText("Online orders: 1399 this week")).toBeVisible();
  await online.click();
  await expect(line.getByText("All orders: 2365 this week")).toBeVisible();

  await page.goto("/docs/charts/bar-list/static");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const list = await revealPreview(page, "ex-selectable-echarts-bar-list");
  const google = list.getByRole("button", { name: /Google/ });
  await google.click();
  await expect(list.getByText("Visits from Google")).toBeVisible();
  await expect(google).toHaveAttribute("aria-pressed", "true");
  await google.click();
  await expect(list.getByText("All visits")).toBeVisible();

  await page.goto("/docs/charts/tracker/static");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const tracker = await revealPreview(page, "ex-select-echarts-tracker");
  await tracker.getByRole("listitem").nth(6).getByRole("button").click();
  await expect(tracker.locator('p[aria-live="polite"]')).toContainText("Nov 7: Late.");
  await expect(tracker.locator('p[aria-live="polite"]')).toContainText("the disk was busy.");
});

test("Portable chart controls update chart options and support chart-specific labels", async ({ page }) => {
  await page.goto("/docs/charts/area-chart/static");
  await chooseFramework(page, "Svelte");
  const area = await revealPreview(page, "ex-selection-echarts-area-chart");
  const store = area.getByRole("button", { name: "Store", exact: true });
  await store.click();
  await expect(store).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => area.locator("hui-chart").evaluate(element =>
    (element as HTMLElement & { options?: { selectedDataKey?: string } }).options?.selectedDataKey
  )).toBe("store");

  await page.goto("/docs/charts/gauge-chart/static");
  await expect(page.locator('article[data-docs-framework="svelte"]')).toBeAttached();
  const gauge = await revealPreview(page, "ex-needle-echarts-gauge-chart");
  await gauge.getByRole("button", { name: "Next reading" }).click();
  await expect(gauge.getByText("61%", { exact: true })).toBeVisible();

  await page.goto("/docs/charts/scatter-chart/static");
  await expect(page.locator('article[data-docs-framework="svelte"]')).toBeAttached();
  const scatter = await revealPreview(page, "ex-point-click-echarts-scatter-chart");
  await scatter.getByLabel("Park").selectOption("Hillcrest");
  await expect(scatter.locator('p[aria-live="polite"]')).toHaveText("18 km of trails, 55k visitors a month");

  await page.goto("/docs/charts/waterfall-chart/static");
  await expect(page.locator('article[data-docs-framework="svelte"]')).toBeAttached();
  const waterfall = await revealPreview(page, "ex-table-echarts-waterfall-chart");
  await expect(waterfall.getByRole("row", { name: /July.*\$95k/ })).toBeVisible();
});

test("Chart UI guides keep their live ranges and copied code when the framework changes", async ({ page }) => {
  await page.goto("/docs/charts/ui/brush");
  await chooseFramework(page, "Vue");
  await expect(page.getByRole("heading", { name: "Show the chosen range", exact: true })).toBeAttached();
  const range = await revealPreview(page, "ex-brush-range-echarts-area-chart");
  const summary = range.locator('p[aria-live="polite"]');
  const initial = await summary.textContent();
  const canvas = range.locator("canvas").first();
  await expect(canvas).toBeVisible();
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) throw new Error("The area chart has no canvas bounds");
  const handleY = bounds.y + bounds.height - 34;
  await page.mouse.move(bounds.x + 8, handleY);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 3, handleY, { steps: 18 });
  await page.mouse.up();
  await expect(summary).not.toHaveText(initial ?? "");
  const rangeDemo = page.locator('[data-component-preview="ex-brush-range-echarts-area-chart"]');
  await rangeDemo.getByRole("tab", { name: "Code" }).click();
  await expect(rangeDemo.locator("pre code")).toContainText("chart-range-change");

  const presets = await revealPreview(page, "ex-range-presets-echarts-area-chart");
  await presets.getByRole("button", { name: "Last 7 days" }).click();
  await expect(presets.getByRole("button", { name: "Last 7 days" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => presets.locator("hui-chart").evaluate(element =>
    (element as HTMLElement & { options?: { data?: unknown[] } }).options?.data?.length
  )).toBe(7);

  await page.goto("/docs/charts/ui/legend");
  await expect(page.locator('article[data-docs-framework="vue"]')).toBeAttached();
  const legend = await revealPreview(page, "ex-selection-echarts-line-chart");
  await legend.getByRole("button", { name: "Store orders" }).click();
  await expect(legend.getByText("Store orders: 966 this week")).toBeVisible();
});

test("Audio Orb and Liquid Glass playgrounds retain their controls and framework code", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/shaders/audio-orb");
  await chooseFramework(page, "Vue");
  const orb = page.locator('[data-component-preview="audio-orb-demo"]');
  await orb.scrollIntoViewIfNeeded();
  const visual = orb.locator('hui-shader[name="audio-orb"] [data-slot="audio-orb"]');
  await expect(visual).toHaveAttribute("data-state", "speaking");
  const controls = orb.getByRole("region", { name: "Audio Orb controls" });
  await controls.getByRole("combobox", { name: "State", exact: true }).click();
  await page.getByRole("option", { name: "Thinking", exact: true }).click();
  await expect(visual).toHaveAttribute("data-state", "thinking");
  await orb.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(orb.locator("pre")).toContainText('import "honestui/shaders.css"');
  await expect(orb.locator("pre")).toContainText('name="audio-orb"');
  await expect(orb.locator("pre")).toContainText('state="thinking"');

  await page.goto("/docs/shaders/liquid-glass");
  await expect(page.locator('article[data-docs-framework="vue"]')).toBeAttached();
  const glass = page.locator('[data-component-preview="liquid-glass-demo"]');
  await glass.scrollIntoViewIfNeeded();
  const panel = glass.locator('hui-shader[name="liquid-glass"] [data-slot="liquid-glass"]');
  await expect(panel.getByText("Glass Houses")).toBeVisible();
  const before = await panel.evaluate(element => getComputedStyle(element).borderRadius);
  await glass.getByRole("region", { name: "Liquid Glass controls" })
    .getByRole("slider", { name: "Radius", exact: true }).press("ArrowRight");
  await expect.poll(() => panel.evaluate(element => getComputedStyle(element).borderRadius)).not.toBe(before);
  await glass.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(glass.locator("pre")).toContainText('name="liquid-glass"');
  await expect(glass.locator("pre")).toContainText("Glass Houses");
});

test("Portable shader demos reveal the photo and keep their status transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/shaders/pixelate");
  await chooseFramework(page, "Angular");
  const photo = await revealPreview(page, "pixelate-preview");
  const pixel = photo.locator('hui-shader[name="pixelate"]');
  await expect(pixel).toHaveAttribute("pixel-size", "32");
  await photo.getByRole("button", { name: "Show the photo" }).click();
  await expect(pixel).toHaveAttribute("pixel-size", "1");
  await expect(photo.getByRole("img", { name: "Blue and orange apartment buildings against a clear sky." })).toBeAttached();

  await page.goto("/docs/shaders/shimmer-text");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const shimmer = await revealPreview(page, "shimmer-text-status");
  await shimmer.getByRole("button", { name: "Finish" }).click();
  await expect(shimmer.getByRole("status")).toHaveText("Read three files");
  await expect(shimmer.locator('[data-slot="shimmer-text"]')).not.toHaveAttribute("data-active");
  await shimmer.getByRole("button", { name: "Start again" }).click();
  await expect(shimmer.getByRole("status")).toHaveText("Reading three files…");

  await page.goto("/docs/shaders/pulsing-border");
  await expect(page.locator('article[data-docs-framework="angular"]')).toBeAttached();
  const pulse = await revealPreview(page, "pulsing-border-ai-input");
  const prompt = pulse.getByRole("textbox", { name: "Prompt" });
  await expect(pulse.getByRole("button", { name: "Send" })).toBeDisabled();
  await prompt.fill("Draft a title");
  await expect(pulse.getByRole("button", { name: "Send" })).toBeEnabled();
  await prompt.press("Enter");
  await expect(pulse.locator('[data-slot="pulsing-border"]')).toHaveAttribute("data-active", "");
  await expect(pulse.getByText("Thinking…")).toBeVisible();
  await expect(prompt).toHaveValue("");
  await expect(pulse.locator('[data-slot="pulsing-border"]')).not.toHaveAttribute("data-active");
});

test("portable shaders retain overlaid content, rounded glow, and Aurora height", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/shaders/dither-wave");
  await chooseFramework(page, "HTML");
  const card = await revealPreview(page, "dither-wave-card");
  const balance = card.locator("hui-shader .hui-embed-mount").getByText("$12,480.00", { exact: true });
  await expect(balance).toBeVisible();

  await page.goto("/docs/shaders/ai-glow-border");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const palettes = await revealPreview(page, "ai-glow-border-palettes");
  const glow = palettes.locator('[data-slot="ai-glow-border"]').first();
  await expect.poll(() => glow.evaluate(element => {
    const child = element.querySelector(".rounded-2xl");
    return child && getComputedStyle(element).borderTopLeftRadius === getComputedStyle(child).borderTopLeftRadius;
  })).toBe(true);

  await page.goto("/docs/shaders/aurora");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const hero = await revealPreview(page, "aurora-hero");
  await expect(hero.locator('hui-shader[name="aurora"]')).toHaveAttribute("shader-height", "0.72");
  await expect(hero.locator("canvas")).toBeVisible();
});

test("Portable Audio Orb releases the stream and Liquid Glass supports keyboard and pointer movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        const context = new AudioContext();
        const stream = context.createMediaStreamDestination().stream;
        Reflect.set(window, "demoAudioTrack", stream.getAudioTracks()[0]);
        return stream;
      },
    });
  });

  await page.goto("/docs/shaders/audio-orb");
  await chooseFramework(page, "HTML");
  const microphone = await revealPreview(page, "audio-orb-microphone");
  await microphone.getByRole("button", { name: "Use microphone" }).click();
  await expect(microphone.locator('[data-slot="audio-orb"]')).toHaveAttribute("data-state", "listening");
  await microphone.getByRole("button", { name: "Stop" }).click();
  await expect(microphone.locator('[data-slot="audio-orb"]')).toHaveAttribute("data-state", "idle");
  await expect.poll(() => page.evaluate(() => Reflect.get(window, "demoAudioTrack")?.readyState)).toBe("ended");

  await page.goto("/docs/shaders/liquid-glass");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const toolbar = await revealPreview(page, "liquid-glass-draggable");
  await expect(toolbar.locator('[data-slot="liquid-glass"]')).toBeVisible();
  const handle = toolbar.getByRole("button", { name: "Move toolbar" });
  const position = toolbar.locator("[data-glass-position]");
  await handle.press("ArrowRight");
  await expect(position).toHaveCSS("transform", "matrix(1, 0, 0, 1, 16, 0)");
  await toolbar.getByRole("button", { name: "Italic" }).click();
  await expect(toolbar.getByRole("button", { name: "Italic" })).toHaveAttribute("aria-pressed", "true");
  await toolbar.evaluate(element => element.scrollIntoView({ behavior: "instant", block: "center" }));
  const bounds = await handle.boundingBox();
  if (!bounds) throw new Error("The glass toolbar handle is missing");
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 24, bounds.y + bounds.height / 2 + 16, { steps: 4 });
  await page.mouse.up();
  await expect(position).toHaveCSS("transform", "matrix(1, 0, 0, 1, 40, 16)");
});

test("native select examples retain field validation and task filtering in portable previews", async ({ page }) => {
  await page.goto("/docs/components/native-select");
  await chooseFramework(page, "HTML");

  const field = await revealPreview(page, "native-select-field");
  const country = field.getByRole("combobox", { name: "Country" });
  const error = field.getByText("Choose the country you ship to.");
  const submit = field.getByRole("button", { name: "Continue" });
  await expect(country).toHaveAccessibleDescription("Used to calculate shipping and tax.");
  await submit.click();
  await expect(error).toBeVisible();
  await expect(country).toHaveAttribute("aria-invalid", "true");
  await country.selectOption("ca");
  await expect(error).toBeHidden();
  await submit.click();
  await expect(field.getByRole("status")).toHaveText("Country saved.");

  const toolbar = await revealPreview(page, "native-select-toolbar");
  const status = toolbar.getByRole("combobox", { name: "Filter by status" });
  const due = toolbar.getByRole("combobox", { name: "Sort by due date" });
  await status.selectOption("in-progress");
  await due.selectOption("latest");
  await expect(toolbar.getByRole("listitem")).toHaveText([
    "Review sign-up flowMar 9",
    "Fix CSV exportMar 1",
  ]);
  await status.selectOption("all");
  await expect(toolbar.getByRole("listitem")).toHaveCount(4);
  await expect(toolbar.getByRole("listitem").first()).toContainText("Review sign-up flow");
});

test("the portable switch shows pending state and restores the last saved preference on failure", async ({ page }) => {
  await page.goto("/docs/components/switch");
  await chooseFramework(page, "HTML");

  const preview = await revealPreview(page, "switch-pending");
  const preference = preview.getByRole("switch", { name: "Marketing emails" });
  const status = preview.getByRole("status");
  await expect(preference).toBeChecked();
  await expect(status).toHaveText("On");
  await preference.press("Space");
  await expect(status).toHaveText("Saving…");
  await expect(preference).toHaveAttribute("aria-readonly", "true");
  await expect(preference).not.toBeChecked();
  await preference.press("Space");
  await expect(preference).not.toBeChecked();
  await expect(status).toHaveText("Couldn't save. Try again.");
  await expect(preference).toBeChecked();
  await expect(preference).not.toHaveAttribute("aria-readonly");
});

test("the glass toolbar fits inside a phone-width preview", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/docs/shaders/liquid-glass");

  for (const framework of ["React", "HTML"]) {
    if (framework === "HTML") await chooseFramework(page, framework);
    const frame = await revealPreview(page, "liquid-glass-draggable");
    const toolbar = frame.getByRole("toolbar", { name: "Text formatting" });
    await expect(toolbar).toBeVisible();
    const scene = frame.locator('img[alt=""]').first();
    const [toolsBounds, sceneBounds] = await Promise.all([toolbar.boundingBox(), scene.boundingBox()]);
    if (!toolsBounds || !sceneBounds) throw new Error("The glass toolbar or its scene is missing");
    expect(toolsBounds.x).toBeGreaterThanOrEqual(sceneBounds.x);
    expect(toolsBounds.x + toolsBounds.width).toBeLessThanOrEqual(sceneBounds.x + sceneBounds.width);
  }
});

test("portable groups keep clipboard and split menu actions working", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/components/group");
  await chooseFramework(page, "HTML");
  const invite = await revealPreview(page, "group-with-input");
  await expect(invite.getByRole("textbox", { name: "Invite link" })).toHaveValue("https://honestui.dev/invite/aurora");
  await invite.getByRole("button", { name: "Copy", exact: true }).click();
  await expect(invite.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("https://honestui.dev/invite/aurora");

  const publish = await revealPreview(page, "group-split-button");
  await publish.getByRole("button", { name: "Publish now" }).click();
  await expect(publish.getByRole("status")).toHaveText("Published now.");
  await publish.getByRole("button", { name: "More ways to publish" }).click();
  await page.getByRole("menuitem", { name: "Schedule for tomorrow" }).click();
  await expect(publish.getByRole("status")).toHaveText("Scheduled for tomorrow.");
});

test("portable input group addons update their controls and status", async ({ page }) => {
  await page.goto("/docs/components/input-group");
  await chooseFramework(page, "HTML");
  const buttons = await revealPreview(page, "input-group-buttons");
  const password = buttons.getByLabel("Password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await buttons.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  const code = buttons.getByRole("textbox", { name: "Discount code" });
  const apply = buttons.getByRole("button", { name: "Apply" });
  await code.clear();
  await expect(apply).toBeDisabled();
  await code.fill("FALL20");
  await apply.click();
  await expect(buttons.getByRole("status")).toHaveText("FALL20 applied.");

  const editor = await revealPreview(page, "input-group-textarea");
  const reply = editor.getByRole("textbox", { name: "Reply" });
  await reply.fill("Thanks!");
  await expect(editor.getByText("173 characters left")).toBeVisible();
  await editor.getByRole("button", { name: "Send" }).click();
  await expect(reply).toBeEmpty();
  await expect(editor.getByText("180 characters left")).toBeVisible();
  await expect(editor.getByRole("status")).toHaveText("Reply sent.");
});

test("portable select exposes group labels and form validation on the visible trigger", async ({ page }) => {
  await page.goto("/docs/components/select");
  await chooseFramework(page, "HTML");
  const grouped = await revealPreview(page, "select-with-groups");
  await grouped.getByRole("combobox", { name: "Framework" }).click();
  const list = page.getByRole("listbox");
  await expect(list.getByRole("group", { name: "Frontend" })).toBeVisible();
  await expect(list.getByRole("group", { name: "Backend" })).toBeVisible();
  await list.getByRole("option", { name: "Django", exact: true }).click();
  await expect(grouped.getByRole("combobox", { name: "Framework" })).toHaveText("Django");

  const form = await revealPreview(page, "select-form");
  const select = form.getByRole("combobox", { name: "Framework" });
  const save = form.getByRole("button", { name: "Save framework" });
  const error = form.getByText("Select a framework.", { exact: true });
  await expect(select).toHaveAccessibleDescription("Choose the framework used by this project.");
  await save.click();
  await expect(select).toBeFocused();
  await expect(select).toHaveAttribute("aria-invalid", "true");
  await expect(error).toBeVisible();
  await select.click();
  await page.getByRole("option", { name: "Vite", exact: true }).click();
  await expect(error).toBeHidden();
  await save.click();
  await expect(form.getByRole("status")).toHaveText("Submitted framework: vite.");

  const states = await revealPreview(page, "select-disabled");
  await expect(states.getByRole("combobox", { name: "Disabled", exact: true })).toBeDisabled();
  const readOnly = states.getByRole("combobox", { name: "Read-only", exact: true });
  await expect(readOnly).toHaveAttribute("aria-readonly", "true");
  await readOnly.press("ArrowDown");
  await expect(readOnly).toHaveAttribute("aria-expanded", "false");

  const icons = await revealPreview(page, "select-with-icons");
  const theme = icons.getByRole("combobox", { name: "Theme" });
  const activeIcon = theme.locator('[data-slot="select-value-icon"] svg');
  const originalIcon = await activeIcon.innerHTML();
  await theme.click();
  await page.getByRole("option", { name: "Dark", exact: true }).click();
  await expect(theme).toHaveText("Dark");
  await expect(activeIcon).toBeVisible();
  expect(await activeIcon.innerHTML()).not.toBe(originalIcon);
});

test("portable measurement demos render formatted text and update completed steps", async ({ page }) => {
  await page.goto("/docs/components/progress");
  await chooseFramework(page, "HTML");
  const upload = await revealPreview(page, "progress-with-formatted-value");
  await expect(upload.getByRole("progressbar", { name: "Uploading video" })).toHaveAttribute("aria-valuetext", "318 of 512 MB uploaded");
  await expect(upload.getByText("318 of 512 MB", { exact: true })).toBeVisible();

  const onboarding = await revealPreview(page, "progress-onboarding");
  const progress = onboarding.getByRole("progressbar", { name: "Set up your workspace" });
  await expect(progress).toHaveAttribute("aria-valuetext", "1 of 3 steps done");
  await onboarding.getByRole("checkbox", { name: "Invite your team" }).press("Space");
  await onboarding.getByRole("checkbox", { name: "Import a project" }).press("Space");
  await expect(progress).toHaveAttribute("aria-valuetext", "3 of 3 steps done");
  await expect(progress).toHaveAttribute("data-complete");
  await onboarding.getByRole("checkbox", { name: "Create a workspace" }).press("Space");
  await expect(onboarding.getByText("2 of 3", { exact: true })).toBeVisible();

  await page.goto("/docs/components/meter");
  const quota = await revealPreview(page, "meter-storage-quota");
  await expect(quota.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuetext", "14.2 GB of 20 GB used");
  await expect(quota.getByText("14.2 GB of 20 GB", { exact: true })).toBeVisible();
  const readings = await revealPreview(page, "meter-circular-statuses");
  await expect(readings.getByRole("meter", { name: "Strong signal" })).toHaveAttribute("aria-valuenow", "88");
  await expect(readings.getByText("88%", { exact: true })).toBeVisible();
});

test("portable skeleton keeps its loading, content, and screen-reader states in sync", async ({ page }) => {
  await page.goto("/docs/components/skeleton");
  await chooseFramework(page, "HTML");
  const dashboard = await revealPreview(page, "skeleton-dashboard-card");
  const revenue = dashboard.getByRole("region", { name: "Revenue" });
  await expect(revenue).toHaveAttribute("aria-busy", "true");
  await expect(dashboard.getByRole("status")).toHaveText("Loading revenue");
  await dashboard.getByRole("button", { name: "Show content" }).click();
  await expect(revenue).toHaveAttribute("aria-busy", "false");
  await expect(revenue.getByText("$48,290")).toBeVisible();
  await expect(dashboard.getByRole("status")).toHaveText("Revenue loaded");
  await dashboard.getByRole("button", { name: "Show skeleton" }).click();
  await expect(revenue.getByText("$48,290")).toBeHidden();
});

test("portable advanced settings reveal the field with the error and save corrected input", async ({ page }) => {
  await page.goto("/docs/components/collapsible");
  await chooseFramework(page, "HTML");
  const settings = await revealPreview(page, "collapsible-advanced-settings");
  const timeout = settings.getByRole("textbox", { name: "Request timeout, in seconds" });
  const save = settings.getByRole("button", { name: "Save settings" });
  await expect(timeout).toBeHidden();
  await save.click();
  await expect(settings.getByText("Enter a number from 1 to 300.")).toBeVisible();
  await expect(timeout).toBeFocused();
  await timeout.fill("240");
  await save.click();
  await expect(settings.getByRole("status")).toHaveText("Settings saved.");
});

test("portable tables update member roles and explain file selection", async ({ page }) => {
  await page.goto("/docs/components/table");
  await chooseFramework(page, "HTML");
  const selection = await revealPreview(page, "table-selection");
  const all = selection.getByRole("checkbox", { name: "Select all files" });
  await expect(all).toBeChecked({ indeterminate: true });
  await all.press("Space");
  await expect(selection.getByRole("status")).toHaveText("3 of 3 selected");
  const file = selection.getByRole("checkbox", { name: "Select Homepage.fig" });
  await file.press("Space");
  await expect(selection.getByRole("status")).toHaveText("2 of 3 selected");
  await expect(all).toBeChecked({ indeterminate: true });

  const roles = await revealPreview(page, "table-user-roles");
  const change = roles.getByRole("button", { name: "Change role for Nora Patel" });
  await change.click();
  await expect(page.getByRole("menuitem", { name: "Make admin" })).toBeDisabled();
  await page.getByRole("menuitem", { name: "Make viewer" }).click();
  await expect(roles.getByRole("row", { name: /Nora Patel/ }).getByRole("cell", { name: "Viewer" })).toBeVisible();
  await change.click();
  await expect(page.getByRole("menuitem", { name: "Make viewer" })).toBeDisabled();
  await expect(page.getByRole("menuitem", { name: "Make admin" })).toBeEnabled();
});

test("portable menu keeps zoom actions open and closes after reset", async ({ page }) => {
  await page.goto("/docs/components/menu");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "menu-close-on-click");
  await preview.getByRole("button", { name: "Zoom: 100%" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toHaveAttribute("data-align", "center");
  const zoomIn = menu.getByRole("menuitem", { name: "Zoom in" });
  for (let i = 0; i < 10; i++) await zoomIn.click();
  await expect(zoomIn).toBeDisabled();
  await expect(preview.getByRole("button", { name: "Zoom: 200%" })).toHaveAttribute("aria-expanded", "true");
  await menu.getByRole("menuitem", { name: "Zoom out" }).click();
  await expect(zoomIn).toBeEnabled();
  await menu.getByRole("menuitem", { name: "Reset to 100%" }).click();
  await expect(preview.getByRole("button", { name: "Zoom: 100%" })).toHaveAttribute("aria-expanded", "false");
});

test("portable context menus search command values and keep file actions distinct", async ({ page }) => {
  await page.goto("/docs/components/context-menu");
  await chooseFramework(page, "HTML");
  const search = await revealPreview(page, "context-menu-search");
  await search.getByText("Open the context menu to search commands.").click({ button: "right" });
  const input = page.getByRole("combobox", { name: "Search document commands" });
  await expect(input).toBeFocused();
  await input.fill("unavailable");
  await expect(page.getByText("No matching commands.")).toBeVisible();
  await input.fill("export");
  await expect(page.getByRole("option", { name: "Download" })).toBeVisible();
  await input.press("Enter");
  await expect(search.getByText("Download selected")).toBeVisible();

  const files = await revealPreview(page, "context-menu-file-rows");
  await files.getByRole("button", { name: "Actions for Signed contract.pdf" }).click();
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeDisabled();
  await page.getByRole("menuitem", { name: "Copy link" }).click();
  await expect(files.getByText("Copied link to Signed contract.pdf.")).toBeVisible();
  await files.getByText("Pricing notes.docx", { exact: true }).click({ button: "right" });
  await files.getByRole("menu", { name: "Actions for Pricing notes.docx" }).getByRole("menuitem", { name: "Rename" }).click();
  await expect(files.getByText("Renaming Pricing notes.docx.")).toBeVisible();
});

test("portable popovers preserve validation, cancel, and selected swatch", async ({ page }) => {
  await page.goto("/docs/components/popover");
  await chooseFramework(page, "HTML");
  const rename = await revealPreview(page, "popover-edit-name");
  const trigger = rename.getByRole("button", { name: "Rename workspace" });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "Rename workspace" });
  const input = panel.getByRole("textbox", { name: "Name" });
  await expect(input).toHaveValue("Northstar");
  await input.fill("   ");
  await panel.getByRole("button", { name: "Save" }).click();
  await expect(panel.getByText("Enter a name.")).toBeVisible();
  await panel.getByRole("button", { name: "Cancel" }).click();
  await trigger.click();
  await expect(input).toHaveValue("Northstar");
  await input.fill("New workspace");
  await panel.getByRole("button", { name: "Save" }).click();
  await expect(rename.getByText("New workspace", { exact: true })).toBeVisible();
  await expect(panel).toBeHidden();

  const colors = await revealPreview(page, "popover-color-swatch");
  await colors.getByRole("button", { name: "Label color: Blue" }).click();
  await page.getByRole("button", { name: "Green", exact: true }).click();
  await expect(colors.getByRole("button", { name: "Label color: Green" })).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("button", { name: "Green", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("the rename popover flips alignment like React on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 970 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/popover");

  const openRename = async () => {
    const preview = await revealPreview(page, "popover-edit-name");
    await preview.getByRole("button", { name: "Rename workspace" }).click();
    const popup = page.getByRole("dialog", { name: "Rename workspace" });
    await expect(popup).toHaveAttribute("data-align", "end");
    return popup;
  };

  const react = await openRename();
  const reference = await react.boundingBox();
  expect(reference).not.toBeNull();
  await react.getByRole("button", { name: "Cancel" }).click();
  await chooseFramework(page, "HTML");
  const html = await openRename();
  const portable = await html.boundingBox();
  expect(portable?.x).toBe(reference?.x);
  expect(portable?.width).toBe(reference?.width);
});

test("portable field examples validate password rules and submit profile data", async ({ page }) => {
  await page.goto("/docs/components/field");
  await chooseFramework(page, "HTML");
  const rules = await revealPreview(page, "field-validity");
  const password = rules.getByLabel("New password");
  await password.fill("simple3");
  await expect(password).toHaveAttribute("aria-invalid", "true");
  await expect(rules.getByRole("list", { name: "Password rules" })).toContainText("A number(met)");
  await password.fill("Sufficient12");
  await expect(password).not.toHaveAttribute("aria-invalid");
  await expect(rules.getByText("(met)", { exact: true })).toHaveCount(3);

  const profile = await revealPreview(page, "field-complete-form");
  const email = profile.getByRole("textbox", { name: "Email address" });
  await profile.getByRole("textbox", { name: "Full name" }).fill("Ada Lovelace");
  await email.fill("invalid");
  await email.press("Tab");
  await expect(profile.getByText("Use the format name@example.com.")).toBeVisible();
  await email.fill("ada@example.com");
  await profile.getByRole("combobox", { name: "Role" }).click();
  await page.getByRole("option", { name: "Developer" }).click();
  await profile.getByRole("checkbox", { name: "Send me product news" }).press("Space");
  await profile.getByRole("button", { name: "Save profile" }).click();
  await expect(profile.getByRole("status")).toHaveText("Saved Ada Lovelace (ada@example.com) as developer. Product news on.");
});

test("portable fieldset disables its controls until company details are requested", async ({ page }) => {
  await page.goto("/docs/components/fieldset");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "fieldset-disabled");
  const toggle = preview.getByRole("switch", { name: "I am buying for a company" });
  const company = preview.getByRole("textbox", { name: "Company", exact: true });
  await expect(company).toBeDisabled();
  await toggle.press("Space");
  await expect(company).toBeEnabled();
  await company.fill("New company");
  await toggle.press("Space");
  await expect(company).toBeDisabled();
  await expect(company).toHaveValue("New company");
});

test("portable radio examples validate a selection and submit with keyboard navigation", async ({ page }) => {
  await page.goto("/docs/components/radio-group");
  await chooseFramework(page, "HTML");
  const shipping = await revealPreview(page, "radio-group-error");
  await shipping.getByRole("button", { name: "Continue" }).click();
  const standard = shipping.getByRole("radio", { name: /Standard/ });
  const express = shipping.getByRole("radio", { name: /Express/ });
  await expect(standard).toHaveAttribute("aria-invalid", "true");
  await standard.press("ArrowDown");
  await expect(express).toBeChecked();
  await expect(shipping.getByRole("alert")).toBeHidden();
  const form = await revealPreview(page, "radio-group-form");
  await form.getByRole("radio", { name: "Next.js" }).press("ArrowDown");
  await expect(form.getByRole("radio", { name: "Vite" })).toBeChecked();
  await form.getByRole("button", { name: "Save framework" }).click();
  await expect(form.getByRole("status")).toHaveText("Saved: vite");
});

test("portable number fields update add-on totals and submit scrubbed values", async ({ page }) => {
  await page.goto("/docs/components/number-field");
  await chooseFramework(page, "HTML");
  const extras = await revealPreview(page, "number-field-ticket-count");
  await expect(extras.getByText("$37", { exact: true })).toBeVisible();
  await extras.getByRole("button", { name: "Add Breakfast" }).click();
  await expect(extras.getByText("$51", { exact: true })).toBeVisible();
  const parking = extras.getByLabel("Parking count");
  await parking.fill("4");
  await expect(extras.getByText("$78", { exact: true })).toBeVisible();

  const stay = await revealPreview(page, "number-field-form");
  const scrubber = stay.locator('[data-slot="number-field-scrub-area"]');
  const handle = await scrubber.boundingBox();
  if (!handle) throw new Error("The number field scrub area is missing");
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y);
  await page.mouse.up();
  const nights = stay.getByLabel("Nights", { exact: true });
  await expect(nights).toHaveValue("11");
  const save = stay.getByRole("button", { name: "Save stay" });
  await save.click();
  await expect(stay.getByRole("status")).toHaveText("Saved 11 nights.");
  await nights.fill("");
  await save.click();
  await expect(stay.getByRole("status")).toHaveText("Stay at least 1 night.");
});

test("portable number format and read-only states follow the visible counter", async ({ page }) => {
  await page.goto("/docs/components/number-field");
  await chooseFramework(page, "HTML");
  const formatted = await revealPreview(page, "number-field-with-formatted-value");
  const rate = formatted.getByLabel("Nightly rate", { exact: true });
  const deposit = formatted.getByLabel("Deposit", { exact: true });
  await expect(rate).toHaveValue("$120.00");
  await rate.press("ArrowUp");
  await expect(rate).toHaveValue("$121.00");
  await deposit.press("ArrowUp");
  await expect(deposit).toHaveValue("25%");
  const states = await revealPreview(page, "number-field-states");
  const readOnly = states.getByLabel("Read-only", { exact: true });
  await expect(readOnly).toHaveAttribute("readonly");
  await readOnly.press("ArrowUp");
  await expect(readOnly).toHaveValue("3");
});

test("portable sheet filters stay nonmodal and update the trigger count", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/docs/components/sheet");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "sheet-filters");
  const filters = preview.getByRole("button", { name: /^Filters/ });
  await expect(filters).toHaveText("Filters (1)");
  await filters.click();
  const sheet = page.getByRole("dialog", { name: "Filter invoices" });
  await expect(sheet).toBeVisible();
  const done = sheet.getByRole("button", { name: "Done" });
  await expect.poll(async () => (await done.boundingBox())?.width ?? 0).toBeGreaterThan(280);
  await expect(preview.locator(".hui-sheet-backdrop")).toHaveCount(0);
  await sheet.getByRole("checkbox", { name: "Draft" }).press("Space");
  await expect(filters).toHaveText("Filters (2)");
  await page.mouse.click(10, 200);
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Clear all" }).click();
  await expect(filters).toHaveText("Filters");
  await done.click();
  await expect(sheet).toBeHidden();
});

test("syntax highlighting keeps the examples below a code block in place", async ({ page }) => {
  await page.goto("/docs/components/preview-card");
  const selector = 'article[data-docs-framework="html"] figure [data-rehype-pretty-code-figure]';
  // Record the initial blocks synchronously with their insertion, even on a warm cache.
  await page.evaluate((selector) => {
    const observer = new MutationObserver(() => {
      const blocks = document.querySelectorAll<HTMLElement>(selector);
      if (!blocks.length) return;
      observer.disconnect();
      for (const block of blocks) {
        block.dataset.initialHeight = String(block.getBoundingClientRect().height);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }, selector);
  await chooseFramework(page, "HTML");
  const blocks = page.locator(`${selector}[data-initial-height]`);
  await expect(blocks.first()).toBeAttached();
  await expect(blocks.filter({ has: page.locator("[data-line]") })).toHaveCount(await blocks.count());
  const shifts = await blocks.evaluateAll((nodes) => nodes.map((block) =>
    block.getBoundingClientRect().height - Number(block.getAttribute("data-initial-height"))
  ));
  expect(shifts).toEqual(shifts.map(() => 0));
});

test("portable shared preview card switches both content and anchor", async ({ page }) => {
  await page.goto("/docs/components/preview-card");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "preview-card-shared");
  const first = preview.getByRole("link", { name: "Get started" });
  const next = preview.getByRole("link", { name: "Theming" });
  await first.hover();
  const card = preview.locator('[data-slot="preview-card-content"]');
  await expect(card.getByText("Install the CLI and add your first component.")).toBeVisible();
  const before = await card.boundingBox();
  await next.focus();
  await expect(card.getByText("Change color, radius, and type with tokens.")).toBeVisible();
  await expect(first).toHaveAttribute("aria-expanded", "false");
  await expect(next).toHaveAttribute("aria-expanded", "true");
  await expect.poll(async () => (await card.boundingBox())?.x).not.toBe(before?.x);
  await next.press("Escape");
  await expect(card).toBeHidden();
});

test("portable action drawer reports its choices and closes", async ({ page }) => {
  await page.goto("/docs/components/drawer");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "drawer-action-sheet");
  const trigger = preview.getByRole("button", { name: "Photo options" });
  for (const [action, status] of [
    ["Duplicate", "Duplicate selected."],
    ["Delete photo", "Photo moved to Recently deleted."],
  ]) {
    await trigger.click();
    const drawer = page.getByRole("dialog", { name: "IMG_2041.jpg" });
    await drawer.getByRole("button", { name: action }).click();
    await expect(preview.locator('[aria-live="polite"]')).toHaveText(status);
    await expect(drawer).toBeHidden();
  }
});

test("portable toolbars retain playback and column settings", async ({ page }) => {
  await page.goto("/docs/components/toolbar");
  await chooseFramework(page, "HTML");

  const playback = await revealPreview(page, "toolbar-media-controls");
  const play = playback.getByRole("button", { name: "Play", exact: true });
  await play.click();
  const pause = playback.getByRole("button", { name: "Pause", exact: true });
  await expect(pause).toBeVisible();
  const next = playback.getByRole("button", { name: "Next recording" });
  await pause.press("ArrowRight");
  await expect(next).toBeFocused();
  await next.press("Enter");
  await expect(playback.getByText("Design review", { exact: true })).toBeVisible();
  await pause.click();
  await expect(play).toBeVisible();

  const density = await revealPreview(page, "toolbar-density-controls");
  const compact = density.getByRole("button", { name: "Compact rows" });
  await compact.click();
  await expect(compact).toHaveAttribute("aria-pressed", "true");
  await density.getByRole("button", { name: "Columns" }).click();
  const amount = density.getByRole("menuitemcheckbox", { name: "Amount" });
  await expect(amount).toHaveAttribute("aria-checked", "false");
  await amount.click();
  await expect(amount).toHaveAttribute("aria-checked", "true");
  await amount.press("Escape");
  await expect(amount).toBeHidden();
  await density.getByRole("button", { name: "Columns" }).click();
  await expect(amount).toHaveAttribute("aria-checked", "true");
});

test("portable menubar keeps document actions and view settings", async ({ page }) => {
  await page.goto("/docs/components/menubar");
  await chooseFramework(page, "HTML");
  const editor = await revealPreview(page, "menubar-editor");
  await editor.getByRole("menuitem", { name: "Document", exact: true }).click();
  await page.getByRole("menu", { name: "Document" }).getByRole("menuitem", { name: "Make a copy" }).click();
  await expect(editor.getByRole("status")).toHaveText("Copy created");

  const view = editor.getByRole("menuitem", { name: "View", exact: true });
  await view.click();
  const settings = page.getByRole("menu", { name: "View" });
  const wordCount = settings.getByRole("menuitemcheckbox", { name: "Word count" });
  await expect(wordCount).toHaveAttribute("aria-checked", "true");
  await wordCount.click();
  await expect(editor.getByText("20 words")).toBeHidden();
  const fullWidth = settings.getByRole("menuitemradio", { name: "Full width" });
  await fullWidth.click();
  await expect(fullWidth).toHaveAttribute("aria-checked", "true");
  await expect(editor.locator("[data-editor-page]")).toHaveClass(/max-w-full/);
  await page.keyboard.press("Escape");
  await expect(settings).toBeHidden();
  await expect(view).toBeFocused();
});

test("portable carousel thumbnails follow pointer and keyboard navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/carousel");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "carousel-thumbnails");
  const forest = preview.getByRole("button", { name: "Show Cedar forest" });
  await forest.click();
  await expect(forest).toHaveAttribute("aria-current", "true");
  await forest.press("ArrowRight");
  await expect(preview.getByRole("button", { name: "Show City bridge" })).toHaveAttribute("aria-current", "true");
  await expect(forest).not.toHaveAttribute("aria-current");
});

test("portable command examples retain search, hotkeys, and page navigation", async ({ page }) => {
  await page.goto("/docs/components/command");
  await chooseFramework(page, "HTML");
  const launcher = await revealPreview(page, "command-dialog");
  await expect(launcher.getByRole("button", { name: /^Open command palette/ })).toHaveAttribute("aria-haspopup", "dialog");
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Workspace commands" });
  const search = palette.getByRole("combobox");
  await expect(search).toBeFocused();
  await search.fill("no such command");
  await expect(palette.getByText("No matching commands.")).toBeVisible();
  await search.fill("team");
  await expect(palette.getByRole("option")).toHaveCount(1);
  await search.press("Enter");
  await expect(palette).toBeHidden();
  await expect(launcher.getByText("Opened team members")).toBeVisible();

  const pages = await revealPreview(page, "command-pages");
  const home = pages.getByRole("combobox", { name: "Search commands", exact: true });
  await expect(pages.getByRole("option", { name: /Transfer workspace/ })).toHaveAttribute("aria-disabled", "true");
  await home.press("Enter");
  const appearance = pages.getByRole("combobox", { name: "Search appearance options" });
  await expect(appearance).toBeFocused();
  await appearance.press("Backspace");
  await expect(home).toBeFocused();
  await home.press("Enter");
  await appearance.fill("dark");
  await appearance.press("Enter");
  await expect(home).toHaveValue("");
  await expect(pages.getByText("Appearance set to dark.")).toBeVisible();
});

test("portable resizable panels snap closed and remember their layout", async ({ page }) => {
  await page.goto("/docs/components/resizable");
  await chooseFramework(page, "HTML");
  let preview = await revealPreview(page, "resizable-collapsible");
  let handle = preview.getByRole("separator", { name: "Resize channel list" });
  await expect(handle).toHaveAttribute("aria-valuenow", "28");
  await handle.press("ArrowRight");
  await expect(handle).toHaveAttribute("aria-valuenow", "33");
  await preview.getByRole("button", { name: "Hide channels" }).click();
  await expect(handle).toHaveAttribute("aria-valuenow", "0");
  await preview.getByRole("button", { name: "Show channels" }).click();
  await expect(handle).toHaveAttribute("aria-valuenow", "33");
  // Wait for the expanded handle to settle and receive pointer events.
  await handle.hover();
  const divider = (await handle.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(divider.x - 0.27 * (await preview.locator("hui-resizable-panel-group").boundingBox())!.width,
    divider.y + divider.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute("aria-valuenow", "0");
  await page.reload();
  preview = await revealPreview(page, "resizable-collapsible");
  handle = preview.getByRole("separator", { name: "Resize channel list" });
  await expect(preview.getByRole("button", { name: "Show channels" })).toHaveAttribute("aria-expanded", "false");
  await handle.press("Enter");
  await expect(handle).toHaveAttribute("aria-valuenow", "28");
});

test("portable drawer snaps between the route summary and full route", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 970 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/drawer");
  await chooseFramework(page, "HTML");
  const preview = await revealPreview(page, "drawer-snap-points");
  const trigger = preview.getByRole("button", { name: "View route" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Route 12 · 8 stops" });
  const popup = dialog.locator('[data-slot="drawer-popup"]');
  const handle = popup.locator('[data-slot="drawer-handle"]');
  const top = async () => Math.round((await popup.boundingBox())?.y ?? -1);
  const drag = async (amount: number) => {
    const grip = (await handle.boundingBox())!;
    const x = grip.x + grip.width / 2;
    const y = grip.y + grip.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + amount, { steps: 18 });
    await page.waitForTimeout(145);
    await page.mouse.up();
  };
  await expect.poll(top).toBe(750);
  await drag(-590);
  await expect(dialog).toHaveAccessibleDescription("Drag down to return to the summary.");
  await expect(dialog.getByRole("button", { name: "Show summary" })).toHaveAttribute("aria-expanded", "true");
  await expect.poll(top).toBeLessThan(400);
  await drag(430);
  await expect(dialog).toHaveAccessibleDescription("Drag up to see every stop.");
  await expect(dialog.getByRole("button", { name: "Show all stops" })).toHaveAttribute("aria-expanded", "false");
  await expect.poll(top).toBe(750);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("portable sliders format values and enforce the range gap", async ({ page }) => {
  await page.goto("/docs/components/slider");
  await chooseFramework(page, "HTML");
  const range = await revealPreview(page, "slider-range");
  const minimum = range.getByRole("slider", { name: "Minimum price" });
  const maximum = range.getByRole("slider", { name: "Maximum price" });
  await expect(range.getByText("$120 – $340", { exact: true })).toBeVisible();
  await minimum.press("End");
  await expect(minimum).toHaveAttribute("aria-valuetext", "$320");
  await maximum.press("ArrowLeft");
  await expect(range.getByText("$320 – $340", { exact: true })).toBeVisible();

  const labeled = await revealPreview(page, "slider-show-value");
  await expect(labeled.getByText("40%", { exact: true })).toBeVisible();
  await labeled.getByRole("slider", { name: "Confidence threshold" }).press("ArrowRight");
  await expect(labeled.getByText("45%", { exact: true })).toBeVisible();
  const disabled = await revealPreview(page, "slider-disabled");
  await expect(disabled.getByText("320 kbps", { exact: true })).toBeVisible();
  await expect(disabled.getByRole("slider", { name: "Bitrate" })).toBeDisabled();
});

test("portable examples preserve current links, units, and grouped labels", async ({ page }) => {
  await page.goto("/docs/components/navigation-menu");
  await chooseFramework(page, "HTML");
  const navigation = await revealPreview(page, "navigation-menu-active-link");
  const charts = navigation.getByRole("link", { name: "Charts" });
  await expect(charts).toHaveAttribute("href", "/docs/charts");
  await expect(charts).toHaveAttribute("aria-current", "page");

  await page.goto("/docs/components/meter");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const meter = await revealPreview(page, "meter-with-range");
  const reading = meter.getByRole("meter", { name: "Server room" });
  await expect(reading).toHaveAttribute("aria-valuetext", "22°C");
  await reading.evaluate(el => el.setAttribute("value", "27"));
  await expect(meter.getByText("27°C", { exact: true })).toBeVisible();

  await page.goto("/docs/components/fieldset");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const fieldset = await revealPreview(page, "fieldset-radio-group");
  const cycle = fieldset.getByRole("radiogroup", { name: "How often should we bill you?" });
  await expect(cycle).toHaveAccessibleDescription("You can change this at any time.");
});

test("portable examples alternate between autocomplete trigger and clear and restore disabled groups", async ({ page }) => {
  await page.goto("/docs/components/autocomplete");
  await chooseFramework(page, "HTML");
  const autocomplete = await revealPreview(page, "autocomplete-with-trigger-clear");
  await expect(autocomplete.getByRole("button", { name: "Show options" })).toBeVisible();
  const input = autocomplete.getByRole("combobox", { name: "Destination city" });
  await input.fill("Berlin");
  await autocomplete.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(input).toHaveValue("");
  await expect(autocomplete.getByRole("button", { name: "Show options" })).toBeVisible();

  await page.goto("/docs/components/toggle");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const toggles = await revealPreview(page, "toggle-group-with-disabled-item");
  const locked = toggles.getByRole("group", { name: "Locked date range" });
  await expect(locked.getByRole("button", { name: "Week" })).toBeDisabled();
  await locked.evaluate(el => el.removeAttribute("disabled"));
  await expect(locked.getByRole("button", { name: "Week" })).toBeEnabled();

  await page.goto("/docs/components/toolbar");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const toolbars = await revealPreview(page, "toolbar-disabled");
  const toolbar = toolbars.getByRole("toolbar", { name: "Edit, locked" });
  await expect(toolbar.getByRole("button", { name: "Undo" })).toBeDisabled();
  await toolbar.evaluate(el => el.removeAttribute("disabled"));
  await expect(toolbar.getByRole("button", { name: "Undo" })).toBeEnabled();
  await expect(toolbar.getByRole("button", { name: "Redo" })).toBeDisabled();
});

test("asset and theme docs retain their examples and surrounding guide after switching frameworks", async ({ page }) => {
  await page.goto("/docs/icons/usage");
  await chooseFramework(page, "Vue");
  await expect(page.getByRole("heading", { name: "Metadata" })).toBeVisible();
  const logo = await revealPreview(page, "logo-usage");
  await expect(logo.locator('[data-framework-preview="vue"] svg')).toHaveCount(2);
  const vectors = page.locator('[data-component-preview="vector-usage"]');
  await vectors.scrollIntoViewIfNeeded();
  await vectors.getByRole("tab", { name: "Code" }).click();
  await expect(vectors.locator("pre")).toContainText("<template>");

  await page.goto("/docs/theme/typography");
  await expect(page.locator('article[data-docs-framework="vue"]')).toBeAttached();
  await expect(page.getByRole("heading", { name: "Body scale" })).toBeAttached();
  const typography = await revealPreview(page, "theme-type-scale");
  await expect(typography.locator('[data-framework-preview="vue"] h3')).toHaveText("Your March invoice is ready");
});

test("portable charts retain configured icons, percentages, and localized tick suffixes", async ({ page }) => {
  await page.goto("/docs/charts/bar-list/static");
  await chooseFramework(page, "HTML");
  const devices = await revealPreview(page, "ex-track-variant-echarts-bar-list");
  await expect(devices.getByText("Desktop", { exact: true })).toBeVisible();
  await expect(devices.getByText("51.2%", { exact: true })).toBeVisible();
  await expect(devices.locator("[data-chart] svg")).toHaveCount(4);

  await page.goto("/docs/charts/line-chart/static");
  await expect(page.locator('article[data-docs-framework="html"]')).toBeAttached();
  const temperatures = page.locator('[data-component-preview="ex-axis-titles-echarts-line-chart"]');
  await temperatures.scrollIntoViewIfNeeded();
  await expect(temperatures.locator("canvas")).toBeVisible();
  await temperatures.getByRole("tab", { name: "Code" }).click();
  await expect(temperatures.locator("pre")).toContainText('"suffix": "°C"');
});

for (const framework of ["React", "HTML"]) {
  test(`${framework} multi-card carousel can back away from the last visible group in both directions`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/carousel");
    if (framework !== "React") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "carousel-multiple");
    const region = preview.getByRole("region", { name: "Form templates" });
    const viewport = region.locator('[data-slot="carousel-content"], .hui-carousel-content');
    await expect(viewport).toHaveAttribute("tabindex", "0");
    for (const dir of ["ltr", "rtl"]) {
      await region.evaluate((element, direction) => { element.setAttribute("dir", direction); }, dir);
      const position = () => viewport.evaluate((el) => Math.abs(el.scrollLeft));
      const maximum = await viewport.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(maximum).toBeGreaterThan(100);
      await viewport.press("End");
      await expect.poll(position).toBeGreaterThan(maximum - 2);
      const next = region.getByRole("button", { name: /next/i });
      await expect(next).toBeDisabled();
      await viewport.press(dir === "ltr" ? "ArrowLeft" : "ArrowRight");
      await expect.poll(position).toBeLessThan(maximum - 50);
      await expect(next).toBeEnabled();
      await viewport.press("Home");
      await expect.poll(position).toBeLessThan(2);
      await expect(viewport).toBeFocused();
    }
  });

  test(`${framework} empty state displays and clears a local filename without losing focus`, async ({ page }) => {
    await page.goto("/docs/components/empty");
    if (framework !== "React") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "empty-demo");
    const choose = preview.getByRole("button", { name: "Choose file" });
    const clear = preview.getByRole("button", { name: "Clear" });
    await expect(choose).toBeVisible();
    await expect(clear).toBeHidden();
    const picker = page.waitForEvent("filechooser");
    await choose.click();
    const name = "reference-".repeat(10) + ".pdf";
    await (await picker).setFiles({ name, mimeType: "application/pdf", buffer: Buffer.from("test") });
    await expect(preview.getByRole("status")).toHaveText(name);
    expect(await preview.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await clear.click();
    await expect(choose).toBeFocused();
    await expect(preview.getByRole("status")).toHaveText("No files selected");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} profile editor commits saves, discards cancelled edits and fits narrow screens`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await page.goto("/docs/components/dialog");
    if (framework !== "React") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "dialog-demo");
    const trigger = preview.getByRole("button", { name: "Open Dialog" });
    const dialog = page.getByRole("dialog", { name: "Edit profile" });
    const name = dialog.getByRole("textbox", { name: "Name", exact: true });
    const save = dialog.getByRole("button", { name: "Save", exact: true });
    await trigger.click();
    await name.fill("Avery Rivers");
    const formWidth = await name.evaluate(el => el.clientWidth);
    expect(await save.evaluate(el => el.clientWidth)).toBeGreaterThanOrEqual(formWidth - 4);
    await save.click();
    await expect(dialog).toBeHidden();
    await expect(preview.getByRole("status")).toContainText("Avery Rivers");
    await trigger.click();
    await expect(name).toHaveValue("Avery Rivers");
    await name.fill("Uncommitted");
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await trigger.click();
    await expect(name).toHaveValue("Avery Rivers");
  });

  test(`${framework} progress can pause, resume and complete a second run`, async ({ page }) => {
    await page.goto("/docs/components/progress");
    if (framework !== "React") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "progress-demo");
    const bar = preview.getByRole("progressbar");
    await preview.getByRole("button", { name: "Start import" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", /^[1-9]0$/);
    await preview.getByRole("button", { name: "Pause" }).click();
    const paused = await bar.getAttribute("aria-valuenow");
    await expect(preview.getByText("Paused", { exact: true })).toBeVisible();
    await page.waitForTimeout(500);
    await expect(bar).toHaveAttribute("aria-valuenow", paused!);
    await preview.getByRole("button", { name: "Resume" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", "100", { timeout: 8000 });
    await preview.getByRole("button", { name: "Run again" }).click();
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await expect(preview.getByText("Import complete", { exact: true })).toBeVisible({ timeout: 8000 });
  });
}

test.describe("Kanban on a phone", () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });

  test("swiping scrolls the board, dragging the grip reorders, and names fit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/kanban-list");
    const board = page.locator('[data-component-preview="kanban-list-kanban-demo"]');
    await board.scrollIntoViewIfNeeded();
    const scroller = board.locator(".kanban-list__scroller");
    const ava = board.getByRole("button", { name: /^Ava/ });
    await expect(ava).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    const gesture = async (from: { x: number; y: number }, dx: number, dy: number) => {
      for (let i = 0; i <= 10; ++i) {
        await touch.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [{ x: from.x + dx * i / 10, y: from.y + dy * i / 10 }],
        });
      }
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    const handle = ava.locator(".kanban-list__grip");
    await expect(handle).toBeVisible();
    const box = (await handle.boundingBox())!;
    await gesture({ x: box.x + 17, y: box.y + 24 }, 0, 128);
    await expect(board.locator(".kanban-list__live")).toHaveText(/Ava Rodriguez moved to To call, position 2/);
    const card = (await ava.boundingBox())!;
    await gesture({ x: card.x + card.width - 30, y: card.y + 22 }, -145, 0);
    await expect.poll(() => scroller.evaluate(el => el.scrollLeft)).toBeGreaterThan(40);
    await expect(board.locator(".kanban-list__live")).toHaveText(/position 2/);
    const list = page.locator('[data-component-preview="kanban-list-list-demo"]');
    await list.scrollIntoViewIfNeeded();
    for (const preview of [board, list]) {
      const names = preview.locator(".kanban-list__name");
      await expect(names.first()).toBeVisible();
      expect(await names.evaluateAll(items => items.every(el => el.scrollWidth <= el.clientWidth))).toBe(true);
    }
  });
});

for (const [slug, demo, slot] of [
  ["components/carousel", "carousel-demo", "carousel-content"],
  ["components/command", "command-demo", "command-content"],
  ["components/scroll-area", "scroll-area-horizontal", "scroll-area-viewport"],
  ["product/permission-matrix", "permission-matrix-demo", "permission-matrix-grid"],
  ["ai/prompt-bar", "prompt-bar-attachments", "prompt-bar-attachments"],
]) {
  test(`${demo} lets the page scroll at its vertical boundary`, async ({ page }) => {
    await page.goto(`/docs/${slug}`);
    const frame = page.locator(`[data-component-preview="${demo}"]`);
    await frame.scrollIntoViewIfNeeded();
    const area = frame.locator(`[data-slot="${slot}"]`).first();
    await expect(area).toBeVisible();
    await area.evaluate(el => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.scrollTop = el.scrollHeight;
    });
    await area.hover();
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 180);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} resizable panels cancel a drag and keep collapsed content out of focus`, async ({ page }) => {
    await page.goto("/docs/components/resizable");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "resizable-collapsible");
    const handle = preview.getByRole("separator", { name: "Resize channel list" });
    const channels = preview.getByRole("navigation", { name: "Channels" });
    await expect(handle).toHaveAttribute("aria-valuenow", "28");
    await expect(channels).toBeVisible();
    const divider = (await handle.boundingBox())!;
    const initial = await page.evaluate(() => [document.body.style.cursor, document.body.style.userSelect]);
    await page.mouse.move(divider.x + divider.width / 2, divider.y + divider.height / 2);
    await page.mouse.down();
    await page.mouse.move(divider.x + 44, divider.y + divider.height / 2, { steps: 5 });
    await expect(handle).not.toHaveAttribute("aria-valuenow", "28");
    await page.keyboard.press("Escape");
    await expect(handle).toHaveAttribute("aria-valuenow", "28");
    await expect(handle).not.toHaveAttribute("data-dragging");
    expect(await page.evaluate(() => [document.body.style.cursor, document.body.style.userSelect])).toEqual(initial);
    await page.mouse.up();
    const content = preview.locator('nav[aria-label="Channels"]');
    const canFocus = () => content.evaluate(element => {
      element.tabIndex = 0;
      element.focus();
      return document.activeElement === element;
    });
    await handle.press("Enter");
    await expect(handle).toHaveAttribute("aria-valuenow", "0");
    expect(await canFocus()).toBe(false);
    await handle.press("Enter");
    await expect(channels).toBeVisible();
    expect(await canFocus()).toBe(true);
  });
}

test.describe("portable HTML demo interactions", () => {
  async function openDemo(page: Page, name: string) {
    await page.goto(`/docs/components/${name}`);
    if (!(await frameworkTrigger(page).getAttribute("aria-label"))?.endsWith("HTML")) {
      await chooseFramework(page, "HTML");
    }
    const demo = page.locator(`[data-component-preview="${name}-demo"] [data-framework-preview="html"]`);
    await expect(demo).toBeVisible();
    return demo;
  }

  test("actions update draft, crop and clipboard feedback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const actions = await openDemo(page, "button");
    await actions.getByRole("button", { name: "Save draft" }).click();
    await expect(actions.getByRole("status")).toHaveText("Draft saved");

    const crop = await openDemo(page, "aspect-ratio");
    const square = crop.getByRole("button", { name: "1:1" });
    await square.click();
    await expect(square).toHaveAttribute("aria-pressed", "true");
    await expect(crop.locator(".hui-aspect-ratio")).toHaveCSS("aspect-ratio", "1 / 1");

    const link = await openDemo(page, "tooltip");
    await link.getByRole("button", { name: "Copy link" }).click();
    await expect(link.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  });

  test("field feedback follows edits and keyboard changes", async ({ page }) => {
    const email = await openDemo(page, "input");
    const input = email.getByRole("textbox");
    await input.fill("invalid");
    await input.blur();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await input.fill("team@example.com");
    await expect(input).toHaveAttribute("aria-invalid", "false");

    const description = await openDemo(page, "textarea");
    await description.getByRole("textbox").fill("Studio");
    await expect(description.locator("[data-description-length]")).toHaveText("6 / 240");

    const guests = await openDemo(page, "number-field");
    await guests.locator("input:visible").press("ArrowUp");
    await expect(guests.locator("output")).toHaveText("$144");

    const slider = await openDemo(page, "slider");
    await slider.getByRole("slider").press("ArrowRight");
    await expect(slider.locator("[data-opacity-preview]")).toHaveCSS("opacity", "0.73");
  });

  test("playback menu preserves state between selections", async ({ page }) => {
    const demo = await openDemo(page, "menu");
    const trigger = demo.getByRole("button", { name: "Playback" });
    for (const [action, state] of [["Play", "Playing"], ["Next", "Afterglow"], ["Pause", "Paused"]]) {
      await trigger.click();
      await page.getByRole("menuitem", { name: action, exact: true }).click();
      await expect(demo.getByRole("status")).toContainText(state);
    }
  });
});

test("member roles stay on one line and actions remain in view at phone widths", async ({ page }) => {
  await page.goto("/docs/components/table");
  const preview = page.locator('[data-component-preview="table-user-roles"] [data-slot="preview"]');
  for (const framework of ["React", "HTML"]) {
    if (framework === "HTML") await chooseFramework(page, framework);
    await preview.scrollIntoViewIfNeeded();
    const content = framework === "React" ? preview : preview.locator('[data-framework-preview="html"]');
    for (const width of [320, 360, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      const table = content.getByRole("table", { name: "Workspace members" });
      await expect(table.getByRole("button", { name: /Change role/ })).toHaveCount(3);
      await expect(table.getByText("nora@acme.com", { exact: true }).filter({ visible: true })).toHaveCount(1);
      await expect(table.getByRole("columnheader", { name: "Email" })).toHaveCount(width < 400 ? 0 : 1);
      await expect.poll(() => table.evaluate((element) => {
        const bounds = element.parentElement!.getBoundingClientRect();
        const labels = [...element.querySelectorAll("[data-member-role]")];
        const actions = [...element.querySelectorAll("button")];
        return labels.length === 3 && labels.every(label => {
          const range = document.createRange();
          range.selectNodeContents(label);
          return range.getClientRects().length === 1;
        }) && actions.every(button => button.getBoundingClientRect().right <= bounds.right + 1);
      })).toBe(true);
    }
  }
});

test("portable calendar presets update the displayed month and event names describe the marks", async ({ page }) => {
  await page.goto("/docs/components/calendar");
  await chooseFramework(page, "HTML");
  const presets = await revealPreview(page, "calendar-presets");
  await presets.getByRole("button", { name: "In 2 weeks" }).click();
  await expect(presets.getByRole("button", { name: "In 2 weeks" })).toHaveAttribute("aria-pressed", "true");
  const target = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 14);
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  });
  await expect(presets.locator(`[data-day="${target}"][data-selected]`)).toBeVisible();
  const events = await revealPreview(page, "calendar-events");
  await expect(events.getByRole("button", { name: /deadline/i })).toHaveCount(3);
  await expect(events.getByRole("button", { name: /time off/i })).toHaveCount(3);
});

test("portable sorting moves rows and only the sorted header announces its direction", async ({ page }) => {
  await page.goto("/docs/components/table");
  await chooseFramework(page, "Vue");
  const table = await revealPreview(page, "table-sortable");
  const sort = table.getByRole("button", { name: "Visits" });
  await sort.click();
  await expect(sort).toBeFocused();
  await expect(table.locator('th[aria-sort="ascending"]')).toHaveText("Visits");
  await expect(table.locator("tbody td:first-child")).toHaveText(["Changelog", "Integrations", "Pricing", "Home"]);
  await table.getByRole("button", { name: "Conversion" }).press("Enter");
  await expect(table.locator("th[aria-sort]")).toHaveCount(1);
  await expect(table.locator("th[aria-sort]")).toHaveText("Conversion");
  await expect(table.locator("tbody td:first-child")).toHaveText(["Changelog", "Home", "Integrations", "Pricing"]);
});

test("portable combobox search keeps the chosen label in its trigger", async ({ page }) => {
  await page.goto("/docs/components/combobox");
  await chooseFramework(page, "HTML");
  const picker = await revealPreview(page, "combobox-picker");
  const trigger = picker.getByRole("button", { name: "Project" });
  await expect(trigger).toContainText("Website redesign");
  await trigger.press("Enter");
  const search = picker.getByRole("combobox", { name: "Search projects" });
  await expect(search).toBeFocused();
  await search.fill("migr");
  await expect(picker.getByRole("option")).toHaveText(["Billing migration"]);
  await search.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(trigger).toContainText("Billing migration");
  await trigger.click();
  await expect(search).toHaveValue("");
  await expect(picker.getByRole("option")).toHaveCount(5);
  await search.press("Escape");
  await expect(trigger).toBeFocused();
});

test("portable carousel supports explicit playback with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/carousel");
  await chooseFramework(page, "HTML");
  const carousel = await revealPreview(page, "carousel-autoplay");
  const play = carousel.getByRole("button", { name: "Play slideshow" });
  await expect(play).toBeEnabled();
  await play.press("Space");
  await expect(carousel.getByRole("button", { name: "Pause slideshow" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(play).toBeVisible();
  await carousel.getByRole("button", { name: "Go to slide 3" }).click();
  await expect(carousel.locator('[aria-current="true"]')).toHaveAccessibleName("Go to slide 3");
});

for (const framework of ["React", "HTML"]) {
  test(`${framework} comparison accepts resizing without a drag`, async ({ page }) => {
    await page.goto("/docs/components/resizable");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "resizable-with-handle");
    const handle = preview.getByRole("separator", { name: "Resize comparison" });
    const width = preview.getByLabel("Original width (%)", { exact: true });
    await expect(handle).toHaveAttribute("aria-valuemax", "75");
    await width.focus();
    await width.press("ControlOrMeta+a");
    await width.pressSequentially("61");
    await width.press("Tab");
    await expect(handle).toHaveAttribute("aria-valuenow", "61");
    await preview.locator('[data-slot="number-field-increment"]').click();
    await expect(handle).toHaveAttribute("aria-valuenow", "62");
    await handle.press("End");
    await expect(width).toHaveValue("75");
    await handle.dblclick();
    await expect(width).toHaveValue("50");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} meter card switches the displayed and announced units`, async ({ page }) => {
    await page.goto("/docs/components/meter");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "meter-plan-usage");
    const seats = preview.getByRole("meter", { name: "Seats" });
    const label = seats.locator('[data-slot="meter-value"]');
    await expect(label).toHaveText("8 of 10");
    await preview.getByRole("button", { name: "Show %" }).click();
    await expect(label).toHaveText("80%");
    await expect(seats).toHaveAttribute("aria-valuetext", "80%");
    await preview.getByRole("button", { name: "Show counts" }).click();
    await expect(label).toHaveText("8 of 10");
    await expect(seats).toHaveAttribute("aria-valuetext", "8 of 10");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} field layouts respond to their container and keep switches centered`, async ({ page }) => {
    await page.goto("/docs/components/field");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "field-horizontal");
    const group = preview.locator('[data-slot="field-group"]');
    const control = preview.getByRole("switch", { name: "Public profile" });
    await expect(control).toBeChecked();
    for (const width of [544, 275]) {
      await group.evaluate((el, size) => { el.style.width = `${size}px`; }, width);
      await expect(group.locator('[data-slot="field"]').first()).toHaveCSS("display", width > 512 ? "grid" : "flex");
      const field = group.locator('[data-slot="field"]').last();
      const toggle = field.locator('[role="switch"][data-slot="switch"], .hui-switch').first();
      await expect.poll(async () => {
        const a = (await field.boundingBox())!;
        const b = (await toggle.boundingBox())!;
        return Math.abs((a.y + a.height / 2) - (b.y + b.height / 2));
      }).toBeLessThan(1);
    }
    await preview.getByText("Public profile", { exact: true }).click();
    await expect(control).not.toBeChecked();
    const states = await revealPreview(page, "field-states");
    const required = states.getByRole("textbox", { name: "Full name", exact: true });
    await expect(required).toHaveAttribute("required");
    const label = states.locator('[data-slot="field-label"][data-required]');
    await expect(label).toHaveText("Full name");
    expect(await label.evaluate(el => getComputedStyle(el, "::after").content)).toContain("*");
  });

  test(`${framework} invalid radio submissions return focus and confirm a corrected choice`, async ({ page }) => {
    await page.goto("/docs/components/radio-group");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "radio-group-error");
    const group = preview.getByRole("radiogroup", { name: "Shipping speed" });
    const button = preview.getByRole("button", { name: "Continue" });
    const first = group.getByRole("radio", { name: /Standard/ });
    const before = await group.boundingBox();
    await button.click();
    await expect(first).toBeFocused();
    await expect(first).toHaveAccessibleDescription("Choose a shipping speed before continuing.");
    expect((await group.boundingBox())!.width).toBe(before!.width);
    await page.keyboard.press("ArrowDown");
    await expect(group.getByRole("radio", { name: /Express/ })).toBeChecked();
    await expect(preview.getByRole("alert")).toBeHidden();
    await button.click();
    await expect(preview.getByRole("status")).toHaveText("Express delivery selected.");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} sorting works across the heading and stops at its bottom edge`, async ({ page }) => {
    await page.goto("/docs/components/table");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "table-sortable");
    const table = preview.getByRole("table", { name: "Page performance" });
    const pageHeader = table.getByRole("columnheader", { name: "Page" });
    const visits = table.getByRole("columnheader", { name: "Visits" });
    await expect(visits).toHaveAttribute("aria-sort", "descending");
    // The blank space to the left of right-aligned text also belongs to its sort button.
    await visits.click({ position: { x: 3, y: 3 } });
    await expect(visits).toHaveAttribute("aria-sort", "ascending");
    await expect(visits.locator("svg:visible")).toHaveCount(1);
    const firstRow = table.locator("tbody tr").first();
    await expect(firstRow.locator("td").first()).toHaveText("Changelog");
    await firstRow.locator("td").nth(1).click({ position: { x: 3, y: 2 } });
    await expect(visits).toHaveAttribute("aria-sort", "ascending");
    await pageHeader.getByRole("button").press("Space");
    await expect(pageHeader).toHaveAttribute("aria-sort", "ascending");
    await expect(table.locator("th[aria-sort]")).toHaveCount(1);
    await expect(table.locator("tbody td:first-child")).toHaveText(["Changelog", "Home", "Integrations", "Pricing"]);
  });

  test(`${framework} the empty table lets people clear and reapply the overdue filter`, async ({ page }) => {
    await page.goto("/docs/components/table");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "table-empty");
    const all = preview.getByRole("button", { name: "Show all invoices" });
    await expect(preview.getByRole("table", { name: "Overdue invoices" })).toBeVisible();
    await all.press("Enter");
    const invoices = preview.getByRole("table", { name: "All invoices" });
    await expect(invoices.getByRole("row")).toHaveCount(4);
    await expect(invoices.getByText("No overdue invoices.")).toBeHidden();
    const overdue = preview.getByRole("button", { name: "Show overdue only" });
    await expect(overdue).toBeFocused();
    await overdue.press("Space");
    await expect(all).toBeFocused();
    await expect(preview.getByText("No overdue invoices.")).toBeVisible();
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} the feedback popover labels, validates, and resets the message`, async ({ page }) => {
    await page.goto("/docs/components/popover");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "popover-demo");
    const trigger = preview.getByRole("button", { name: "Give feedback" });
    await trigger.click();
    const popup = page.getByRole("dialog", { name: "Send us feedback" });
    const input = popup.getByRole("textbox", { name: "Message", exact: true });
    await expect(input).toHaveAttribute("required");
    await input.fill("  ");
    const send = popup.getByRole("button", { name: "Send feedback" });
    await send.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveAccessibleDescription("Write a message before sending.");
    await input.fill("Make the legend easier to read.");
    await expect(popup.getByText("Write a message before sending.")).toBeHidden();
    await send.click();
    await expect(popup.getByRole("status")).toHaveText("Thanks for trying the demo.");
    await expect(input).toHaveValue("");
    await input.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.press("Space");
    await expect(popup.getByRole("status")).toContainText("Tell us");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} comments move focus through compose, cancel, post, and removal`, async ({ page }) => {
    await page.goto("/docs/components/empty");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "empty-compact");
    const add = preview.getByRole("button", { name: "Add a comment" });
    const input = preview.getByRole("textbox", { name: "Comment" });
    await add.press("Enter");
    await expect(input).toBeFocused();
    await expect(add).toBeHidden();
    await input.fill("Draft");
    await preview.getByRole("button", { name: "Cancel" }).click();
    await expect(add).toBeFocused();
    await add.click();
    await expect(input).toHaveValue("");
    const post = preview.getByRole("button", { name: "Post comment" });
    await input.fill("   ");
    await expect(post).toBeDisabled();
    await input.fill("  Can we review this?  ");
    await post.press("Enter");
    await expect(preview.getByRole("status")).toHaveText("Can we review this?");
    const remove = preview.getByRole("button", { name: "Remove comment" });
    await expect(remove).toBeFocused();
    await remove.press("Space");
    await expect(add).toBeFocused();
    await expect(preview.getByText("No comments yet")).toBeVisible();
  });

  test(`${framework} the vertical group adjusts zoom and stops at each limit`, async ({ page }) => {
    await page.goto("/docs/components/group");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "group-vertical");
    const level = preview.locator("output");
    const increase = preview.getByRole("button", { name: "Zoom in" });
    const decrease = preview.getByRole("button", { name: "Zoom out" });
    for (let i = 0; i < 4; i++) await increase.click();
    await expect(level).toHaveText("200%");
    await expect(increase).toBeDisabled();
    await preview.getByRole("button", { name: "Reset zoom" }).press("Enter");
    await expect(level).toHaveText("100%");
    for (let i = 0; i < 3; i++) await decrease.press("Space");
    await expect(level).toHaveText("25%");
    await expect(decrease).toBeDisabled();
  });

  test(`${framework} the payment sheet retains the saved value and discards canceled edits`, async ({ page }) => {
    await page.goto("/docs/components/dialog");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "dialog-mobile-sheet");
    await preview.getByRole("button", { name: "Add a payment note" }).click();
    const dialog = page.getByRole("dialog", { name: "Payment note" });
    const note = dialog.getByRole("textbox", { name: "Note" });
    await note.fill("   ");
    await dialog.getByRole("button", { name: "Save note" }).click();
    await expect(dialog.getByText("Enter a payment note.")).toBeVisible();
    await note.fill("  Partial payment  ");
    await note.press("Enter");
    await expect(preview.getByRole("status")).toHaveText("Partial payment");
    const edit = preview.getByRole("button", { name: "Edit payment note" });
    await expect(edit).toBeFocused();
    await edit.press("Enter");
    await note.fill("Discard this");
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await edit.press("Enter");
    await expect(note).toHaveValue("Partial payment");
  });

  test(`${framework} the command footer reflects pointer and keyboard choices`, async ({ page }) => {
    await page.goto("/docs/components/command");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "command-footer");
    const status = preview.locator('[data-slot="command-footer"] [aria-live="polite"]');
    await preview.getByText("New document", { exact: true }).click();
    await expect(status).toHaveText("New document");
    const input = preview.getByRole("combobox", { name: "Search commands" });
    await input.fill("team");
    await input.press("Enter");
    await expect(status).toHaveText("Invite a teammate");
  });
}

for (const framework of ["React", "HTML"]) {
  test(`${framework} forced colors keep slider controls and their marks visible`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/docs/components/slider");
    if (framework === "HTML") await chooseFramework(page, framework);
    const example = await revealPreview(page, "slider-marks");
    const speed = example.getByRole("slider", { name: "Playback speed" });
    await expect(speed).toBeVisible();
    const part = (name: string) => example.locator(`[data-slot="slider-${name}"], .hui-slider-${name}`).first();
    await expect(part("track")).toHaveCSS("border-width", "1px");
    await expect(part("thumb-visual")).toHaveCSS("border-width", "1px");
    await expect(part("indicator")).toHaveCSS("forced-color-adjust", "none");
    const marks = example.locator('[data-slot="slider-mark"], .hui-slider-mark');
    const filled = marks.and(page.locator("[data-filled]"));
    const empty = marks.and(page.locator(":not([data-filled])"));
    for (const key of ["ArrowLeft", "ArrowRight"]) {
      await speed.press(key);
      const fill = await filled.first().evaluate(el => getComputedStyle(el).backgroundColor);
      await expect(empty.first()).not.toHaveCSS("background-color", fill);
    }
  });

  test(`${framework} forced colors keep the command shortcut readable in the highlighted row`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/docs/components/command");
    if (framework === "HTML") await chooseFramework(page, framework);
    const example = await revealPreview(page, "command-demo");
    const row = example.getByRole("option", { name: /Open documents/ });
    await row.hover();
    await expect(row).toHaveAttribute("data-highlighted", "");
    const shortcut = row.locator("kbd");
    await expect(shortcut).toHaveCSS("color", await row.evaluate(el => getComputedStyle(el).color));
    await expect(shortcut).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test(`${framework} button states keep their icon width and fit with increased text spacing`, async ({ page }) => {
    await page.goto("/docs/components/button");
    if (framework === "HTML") await chooseFramework(page, framework);
    await page.setViewportSize({ width: 320, height: 720 });
    const preview = await revealPreview(page, "button-states");
    await page.addStyleTag({ content: `
      [data-component-preview="button-states"] [data-slot="preview"] * {
        letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important;
        line-height: 1.5 !important;
      }
    ` });
    const ready = preview.getByRole("group", { name: "Ready" }).getByRole("button");
    const loading = preview.getByRole("group", { name: "Loading" }).getByRole("button");
    await expect(ready).toHaveCount(3);
    await expect(loading).toHaveCount(3);
    await expect(preview.locator('button[aria-busy="true"]')).toHaveCount(3);
    await expect.poll(() => preview.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    for (let i = 0; i < 3; i++) {
      const [normal, busy] = await Promise.all([ready.nth(i).boundingBox(), loading.nth(i).boundingBox()]);
      expect(Math.abs(normal!.width - busy!.width)).toBeLessThanOrEqual(1);
    }
  });

  test(`${framework} the Invite link stays selectable if clipboard access is unavailable`, async ({ page }) => {
    await page.goto("/docs/components/group");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "group-with-input");
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await preview.getByRole("button", { name: "Copy", exact: true }).click();
    await expect(preview.getByRole("status")).toHaveText("Copy the selected link manually.");
    const input = preview.getByRole("textbox", { name: "Invite link" });
    expect(await input.evaluate((el: HTMLInputElement) =>
      el.selectionStart === 0 && el.selectionEnd === el.value.length)).toBe(true);
  });

  test(`${framework} each invoice link downloads the matching CSV`, async ({ page }) => {
    await page.goto("/docs/components/table");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "table-invoice-list");
    const links = preview.getByRole("link", { name: /Download INV-/ });
    await expect(links).toHaveCount(4);
    const pending = page.waitForEvent("download");
    await preview.getByRole("link", { name: "Download INV-1042 as CSV" }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("INV-1042.csv");
    let content = "";
    for await (const chunk of await download.createReadStream()) content += chunk;
    expect(content).toBe('Invoice,Status,Due,Amount\r\nINV-1042,Paid,Mar 4,"$1,240.00"\r\n');
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(preview.getByText("Due Mar 4", { exact: true })).toBeVisible();
    await expect(preview.getByRole("columnheader", { name: "Due", exact: true })).toBeHidden();
    const area = preview.locator('[data-slot="table-container"]');
    await expect.poll(() => area.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  });

  test(`${framework} switch rows have distinct labels and descriptions and toggle once`, async ({ page }) => {
    await page.goto("/docs/components/switch");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "switch-settings-list");
    await expect(preview.locator("label label")).toHaveCount(0);
    const summary = preview.getByRole("switch", { name: "Weekly summary", exact: true });
    await expect(summary).toHaveAccessibleDescription("What changed in your projects, every Monday.");
    await expect(summary).not.toBeChecked();
    await preview.getByText("Weekly summary", { exact: true }).click();
    await expect(summary).toBeChecked();
    await summary.press("Space");
    await expect(summary).not.toBeChecked();
    await expect(preview.getByRole("switch", { name: "Mentions", exact: true })).toBeChecked();
  });

  test(`${framework} narrow scroll areas keep the first column in view and scroll internally`, async ({ page }) => {
    await page.goto("/docs/components/scroll-area");
    if (framework === "HTML") await chooseFramework(page, framework);
    await page.setViewportSize({ width: 360, height: 768 });
    for (const name of ["scroll-area-horizontal", "scroll-area-both"]) {
      const preview = await revealPreview(page, name);
      const viewport = preview.locator('[data-slot="scroll-area-viewport"], .hui-scroll-area-viewport');
      await expect(viewport).toBeVisible();
      const frame = (await preview.boundingBox())!;
      const area = (await viewport.boundingBox())!;
      expect(area.x).toBeGreaterThanOrEqual(frame.x);
      expect(area.x + area.width).toBeLessThanOrEqual(frame.x + frame.width);
      await viewport.evaluate(el => { el.scrollLeft = 100; });
      await expect.poll(() => viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    }
  });

  test(`${framework} the separated accordion leaves space between panels`, async ({ page }) => {
    await page.goto("/docs/components/accordion");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "accordion-variants");
    const items = preview.locator('[data-variant="separated"] > [data-slot="accordion-item"]');
    await expect(items).toHaveCount(3);
    const gap = await items.evaluateAll(([first, second]) =>
      second.getBoundingClientRect().top - first.getBoundingClientRect().bottom);
    expect(gap).toBeGreaterThanOrEqual(4);
  });

  test(`${framework} route stops can be expanded and collapsed without a drag`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 970 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/drawer");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "drawer-snap-points");
    const trigger = preview.getByRole("button", { name: "View route" });
    await trigger.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Route 12 · 8 stops" });
    const popup = page.locator('[data-slot="drawer-popup"]:visible');
    const top = async () => Math.round((await popup.boundingBox())?.y ?? -1);
    const toggle = dialog.getByRole("button", { name: /Show all stops|Show summary/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(top).toBe(750);
    await toggle.press("Enter");
    await expect(toggle).toHaveAccessibleName("Show summary");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect.poll(top).toBeLessThan(400);
    await expect(toggle).toBeFocused();
    await toggle.press("Space");
    await expect(toggle).toHaveAccessibleName("Show all stops");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect.poll(top).toBe(750);
    await toggle.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test(`${framework} menu checks, switches and radio selections survive reopening`, async ({ page }) => {
    await page.goto("/docs/components/menu");
    if (framework === "HTML") await chooseFramework(page, framework);
    for (const [example, label, option, role, selected] of [
      ["menu-checkbox", "View options", "Show sidebar", "menuitemcheckbox", false],
      ["menu-checkbox", "Editor", "Live preview", "menuitemcheckbox", false],
      ["menu-radio-group", "Theme", "Dark", "menuitemradio", true],
    ] as const) {
      const preview = await revealPreview(page, example);
      const trigger = preview.getByRole("button", { name: label, exact: true });
      const item = page.getByRole(role, { name: option, exact: true });
      await trigger.click();
      await expect(item).toHaveAttribute("aria-checked", String(!selected));
      await item.press("Space");
      await expect(item).toHaveAttribute("aria-checked", String(selected));
      await page.keyboard.press("Escape");
      await expect(item).toBeHidden();
      await trigger.click();
      await expect(item).toHaveAttribute("aria-checked", String(selected));
      await page.keyboard.press("Escape");
      await expect(item).toBeHidden();
    }
  });

  test(`${framework} searchable selects filter, commit and reopen with the full list`, async ({ page }) => {
    await page.goto("/docs/components/select");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "select-searchable");
    const trigger = preview.getByRole("combobox", { name: "Time zone" });
    const popup = page.getByRole("dialog", { name: "Choose a time zone" });
    const search = popup.getByRole("combobox", { name: "Search cities…" });
    await trigger.press("Space");
    await expect(search).toBeFocused();
    if (framework === "React") {
      await page.keyboard.press("Tab");
      await expect(search).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(search).toBeFocused();
    }
    // The available space can shrink when a virtual keyboard appears.
    await popup.evaluate(el => { el.style.maxHeight = "172px"; });
    const selected = popup.getByRole("option", { name: "Toronto" });
    await expect.poll(async () => {
      const [box, row] = await Promise.all([popup.boundingBox(), selected.boundingBox()]);
      return box!.y + box!.height - row!.y - row!.height;
    }).toBeGreaterThanOrEqual(-1);

    // With Toronto selected, Auckland starts out above the scroll window.
    for (let i = 0; i < 13; i++) await search.press("ArrowUp");
    const first = popup.getByRole("option", { name: "Auckland" });
    await expect(first).toHaveAttribute("data-highlighted");
    await expect.poll(async () => {
      const [box, row] = await Promise.all([search.boundingBox(), first.boundingBox()]);
      return row!.y - (box!.y + box!.height);
    }).toBeGreaterThanOrEqual(-1);
    await search.fill("zzzz");
    await expect(popup.getByRole("option")).toHaveCount(0);
    await expect(popup.getByText("No options found.")).toBeVisible();
    await expect(search).not.toHaveAttribute("aria-activedescendant");
    await search.press("Enter");
    await expect(search).toBeFocused();
    await search.fill("york");
    await expect(popup.getByRole("option")).toHaveCount(1);
    await expect(popup.getByRole("option", { name: "New York" })).toBeVisible();
    await expect(popup.getByText("No options found.")).toBeHidden();
    await expect(search).toHaveAttribute("aria-activedescendant", /.+/);
    await search.press("Enter");
    await expect(trigger).toHaveText("New York");
    await expect(trigger).toBeFocused();
    await trigger.press("Space");
    await expect(search).toHaveValue("");
    await expect(popup.getByRole("option", { name: "Toronto" })).toBeVisible();
    await search.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test(`${framework} canvas options retain both visibility and zoom after dismissal`, async ({ page }) => {
    await page.goto("/docs/components/context-menu");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "context-menu-view-options");
    const trigger = preview.locator('[data-slot="context-menu-trigger"]');
    const grid = page.getByRole("menuitemcheckbox", { name: /Pixel grid/ });
    const zoom = page.getByRole("menuitemradio", { name: "200%" });
    await trigger.press("Shift+F10");
    await expect(page.getByRole("menu", { name: "Canvas options" })).toBeVisible();
    await expect(grid).toHaveAttribute("aria-checked", "false");
    await grid.click();
    await zoom.click();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.press("Shift+F10");
    await expect(grid).toHaveAttribute("aria-checked", "true");
    await expect(zoom).toHaveAttribute("aria-checked", "true");
  });

  test(`${framework} a focused context area opens with Shift+F10 and receives focus back on Escape`, async ({ page }) => {
    await page.goto("/docs/components/context-menu");
    if (framework === "HTML") await chooseFramework(page, framework);
    const preview = await revealPreview(page, "context-menu-demo");
    const trigger = preview.locator('[data-slot="context-menu-trigger"]');
    await trigger.press("Shift+F10");
    await expect(page.getByRole("menu", { name: "Document actions" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Copy link" })).toBeVisible();
    await expect(trigger).not.toHaveAttribute("aria-expanded");
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test(`${framework} first and last page links update the window and move focus to the chosen page`, async ({ page }) => {
    await page.goto("/docs/components/pagination");
    if (framework === "HTML") await chooseFramework(page, framework);
    const demo = await revealPreview(page, "pagination-full");
    const nav = demo.getByRole("navigation", { name: "Report pages" });
    const first = nav.getByRole("link", { name: "Go to first page" });
    const last = nav.getByRole("link", { name: "Go to last page" });
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveText("12");
    const url = page.url();
    await first.press("Enter");
    await expect(current).toHaveText("1");
    await expect(current).toBeFocused();
    await expect(first).toBeDisabled();
    await expect(first).not.toHaveAttribute("href");
    await last.click();
    await expect(current).toHaveText("48");
    await expect(current).toBeFocused();
    await expect(last).toBeDisabled();
    await expect(last).not.toHaveAttribute("href");
    await nav.getByRole("link", { name: "Page 47" }).press("Enter");
    await expect(current).toHaveText("47");
    await expect(last).toHaveAttribute("href", "?page=48");
    await expect(first).toHaveAttribute("href", "?page=1");
    await expect(page).toHaveURL(url);
  });
}

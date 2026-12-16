import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const base = "/docs/ai/generative";
const phone = { width: 320, height: 844 };
const button = (host: Page | Locator, name: string) => host.getByRole("button", { name, exact: true });
const editor = (host: Locator) => host.getByRole("textbox", { name: "Honest AI Lang source" });

async function localExample(page: Page, name: string) {
  await page.route("http://localhost:11434/**", (route) => route.abort());
  await page.goto(`${base}/playground`);
  await expect(button(page, "Check again")).toBeVisible();
  await button(page, name).click();
  const sample = page.locator('[data-slot="local-example"]');
  await expect(button(sample, "Playground")).toBeFocused();
  return sample;
}

test("local calculators work offline and keep source drafts separate across examples", async ({ page }) => {
  const sample = await localExample(page, "Split a bill");
  const amount = sample.getByText("$55.35", { exact: true });
  await expect(amount).toBeVisible();
  await sample.getByRole("slider", { name: "People" }).press("ArrowRight");
  await expect(sample.getByText("$44.28", { exact: true })).toBeVisible();
  await button(sample, "Edit source").click();
  const original = await editor(sample).inputValue();
  const changed = original.replace("Per person", "Each guest");
  await editor(sample).fill(changed);
  await expect(sample.getByRole("term").filter({ hasText: "Each guest" })).toBeVisible();
  for (const name of ["Sales report", "Split a bill"]) {
    await sample.getByRole("button", { name: /Change example/ }).click();
    await page.getByRole("menuitemradio", { name }).click();
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(sample.getByRole("heading", { name })).toBeVisible();
    await button(sample, "Edit source").click();
    await expect(editor(sample)).toHaveValue(name === "Sales report" ? /AreaChart/ : changed);
  }
  await button(sample, "Reset example").click();
  await expect(editor(sample)).toHaveValue(original);
  await expect(amount).toBeVisible();
  await button(sample, "Playground").click();
  await expect(button(page, "Split a bill")).toBeFocused();
});

test("switching chart type and preview width preserves the figures and source", async ({ page }) => {
  const sample = await localExample(page, "Sales report");
  const chart = sample.locator('[data-slot="generated-chart"]').first();
  await expect(chart).toHaveAttribute("data-view", "AreaChart");
  await chart.getByRole("button", { name: /Chart type/ }).click();
  await page.getByRole("menuitemradio", { name: "Line" }).click();
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(chart).toHaveAttribute("data-view", "LineChart");
  await chart.locator("summary").click();
  const rows = chart.locator("tbody tr");
  await expect(rows).toHaveCount(12);
  await expect(rows.last()).toContainText("302");
  await button(sample, "Phone width").click();
  await expect(sample.locator('[data-slot="program-output"]')).toHaveCSS("width", "340px");
  await button(sample, "Edit source").click();
  await expect(editor(sample)).toHaveValue(/AreaChart/);
  await expect(chart).toHaveAttribute("data-view", "LineChart");
  await expect(rows.last()).toBeVisible();
  await button(sample, "Reset example").click();
  await expect(chart).toHaveAttribute("data-view", "AreaChart");
});

test("a narrow quiz has keyboard navigation, answer explanations and a stoppable replay", async ({
  page,
}) => {
  await page.setViewportSize(phone);
  const sample = await localExample(page, "Design quiz");
  const choices = ["Tabular figures", "Above the input", "Show a text label and an icon"];
  for (const [i, answer] of choices.entries()) {
    await sample.getByRole("radio", { name: answer, exact: true }).press("Space");
    await button(sample, i === choices.length - 1 ? "Submit answers" : "Next").click();
  }
  await expect(sample.getByText("3 of 3 correct")).toBeVisible();
  await expect(sample.getByText(/Each digit has the same width/)).toBeVisible();
  await button(sample, "Edit source").click();
  await editor(sample).press("Control+Enter");
  await expect(editor(sample)).toHaveAttribute("readonly", "");
  await button(sample, "Stop replay").click();
  await expect(editor(sample)).toBeEditable();
  await expect(sample.getByText("Question 1 of 3", { exact: true })).toBeVisible();
  expect(await sample.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  const result = await new AxeBuilder({ page }).include('[data-slot="local-example"]').analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
});

test("searching by a component name jumps to an editable gallery example and retains its draft", async ({
  page,
}) => {
  await page.goto(`${base}/gallery`);
  const search = page.getByRole("combobox", { name: "Find a generated example" });
  await search.fill("date picker");
  await expect(page.getByRole("option")).toHaveCount(1);
  await search.press("Enter");
  await expect(page).toHaveURL(/#example-form$/);
  const form = page.locator("#example-form");
  await expect(form.getByRole("textbox", { name: "Destination" })).toBeVisible();
  await expect(form).toBeFocused();
  await expect
    .poll(() => form.evaluate((node) => Math.abs(node.getBoundingClientRect().top)))
    .toBeLessThan(220);
  const edit = button(form, "Edit Plan a trip");
  await edit.click();
  const dialog = page.getByRole("dialog", { name: "Plan a trip" });
  const original = await editor(dialog).inputValue();
  const revised = original.replace("Plan your trip", "Plan a weekend");
  await editor(dialog).fill(revised);
  await expect(dialog.getByText("Plan a weekend", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await expect(form.getByText("Plan your trip", { exact: true })).toBeVisible();
  await edit.click();
  await expect(editor(dialog)).toHaveValue(revised);
  await button(dialog, "Reset example").click();
  await expect(editor(dialog)).toHaveValue(original);
});

test("plan cards in the live editor keep their own actions without creating page landmarks", async ({ page }) => {
  await page.goto(`${base}/gallery#example-content-cards`);
  const example = page.locator("#example-content-cards");
  await button(example, "Edit Workspace plans").click();
  const dialog = page.getByRole("dialog", { name: "Workspace plans" });
  await expect(dialog.getByText("per month", { exact: true })).toHaveCount(2);
  await expect(dialog.getByRole("contentinfo")).toHaveCount(0);
  await expect(button(dialog, "Choose Pro")).toBeEnabled();
  await expect(button(dialog, "Choose Mini")).toBeEnabled();
  // During the opening transition the entire panel is translucent over the page.
  await expect(dialog).toHaveCSS("opacity", "1");
  const result = await new AxeBuilder({ page }).include('[data-slot="dialog-popup"]').analyze();
  expect(result.violations.flatMap(({ id, nodes }) =>
    nodes.map(({ target, failureSummary }) => ({ id, target, failureSummary })),
  )).toEqual([]);
});

test("the phone grid shows select labels and can undo a keyboard edit", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto(`${base}/gallery#example-editable-table`);
  const roster = page.locator("#example-editable-table");
  const role = roster.getByText("Engineering", { exact: true }).first();
  await expect(role).toBeVisible();
  expect(
    await role.evaluate((cell) => {
      const range = document.createRange();
      range.selectNodeContents(cell);
      return range.getClientRects().length;
    }),
  ).toBe(1);
  const save = button(roster, "Save changes");
  await expect(save).toBeDisabled();
  await roster.getByText("Alex Kim", { exact: true }).press("Enter");
  const name = roster.getByRole("textbox", { name: "Name" });
  await name.fill("Mina");
  await name.press("Enter");
  await expect(roster.getByRole("status").filter({ hasText: "1 cell changed" })).toBeVisible();
  await expect(save).toBeEnabled();
  await button(roster, "Reset").click();
  await expect(roster.getByText("Alex Kim", { exact: true })).toBeVisible();
  await expect(save).toBeDisabled();
});

test("sandboxed gallery visuals step through the explanation and respect reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${base}/gallery#example-html-visual`);
  const exchange = page.locator("#example-html-visual").frameLocator("iframe").frameLocator("iframe");
  await exchange.getByRole("button", { name: "Next" }).click();
  await expect(exchange.getByText("Step 2 of 3")).toBeVisible();
  await exchange.getByRole("button", { name: "Next" }).click();
  await exchange.getByRole("button", { name: "Start over" }).click();
  await expect(exchange.getByText("Step 1 of 3")).toBeVisible();
  const canvas = page.locator("#example-canvas-visual");
  await canvas.scrollIntoViewIfNeeded();
  const flight = canvas.frameLocator("iframe").frameLocator("iframe");
  const distance = flight.locator("#distance");
  await expect(distance).toHaveText("163.1 m");
  await flight.getByRole("slider", { name: "Speed" }).press("ArrowRight");
  await expect(distance).toHaveText("171.4 m");
  await flight.getByRole("button", { name: "Launch" }).click();
  await expect(flight.getByRole("button", { name: "Replay" })).toBeVisible();
  await flight.getByRole("button", { name: "Reset" }).click();
  await expect(distance).toHaveText("163.1 m");
});

test("gallery actions expose the values that would accompany a message", async ({ page }) => {
  await page.goto(`${base}/gallery#example-choices`);
  const form = page.locator("#example-choices");
  await form.getByRole("radio", { name: /Monthly/ }).click();
  await button(form, "Save preferences").click();
  await expect(form.getByRole("status").filter({ hasText: "Here are my preferences" })).toBeVisible();
  await form.getByText("View form data").click();
  const data = form.locator('[data-slot="prose-code-block"] code');
  await expect(data).toContainText('"frequency"');
  await expect(data).toContainText('"monthly"');
  await form.getByRole("radio", { name: /Weekly/ }).click();
  await expect(data).toContainText('"monthly"');
  await button(form, "Save preferences").click();
  await expect(data).toContainText('"weekly"');
});

test("nearby stops share one legible pin until the reader zooms in", async ({ page }) => {
  await page.setViewportSize(phone);
  const lookups: string[] = [];
  await page.route("**/api/playground/geocode", (route) => {
    lookups.push(route.request().url());
    return route.abort();
  });
  await page.route("https://basemap.nationalmap.gov/**", (route) => route.abort());
  await page.route("https://tiles.openfreemap.org/**", (route) =>
    route.fulfill({
      json: {
        version: 8,
        sources: {},
        layers: [{ id: "land", type: "background", paint: { "background-color": "#ecefeb" } }],
      },
    }),
  );
  await page.goto(`${base}/gallery#example-map`);
  const itinerary = page.locator("#example-map");
  const map = itinerary.getByRole("region", { name: /Map of 3 places/ });
  const pins = map.locator(".maplibregl-marker");
  const group = button(map, "Zoom to stops 2, 3");
  await expect(pins).toHaveCount(2);
  await group.click();
  await expect(pins).toHaveText(["1", "2", "3"]);
  await expect(pins.nth(1)).toBeInViewport();
  await expect(pins.nth(2)).toBeInViewport();
  await button(itinerary, "Show all places").click();
  await expect(group).toBeVisible();
  await button(itinerary, "Show Moab on map").click();
  await expect(pins.nth(2)).toBeInViewport();
  await expect(pins.first()).not.toBeInViewport();
  await button(itinerary, "Show all places").click();
  await expect(group).toBeVisible();
  expect(lookups).toEqual([]);
});

test("a full-screen artifact editor stays above docs navigation and returns focus", async ({ page }) => {
  await page.setViewportSize(phone);
  await page.goto(`${base}/gallery#example-artifact`);
  const card = page.locator("#example-artifact [data-slot=artifact-card]");
  await card.click();
  const panel = page.getByRole("dialog", { name: /Onboarding plan/ });
  await button(panel, "Edit Onboarding plan").click();
  const input = panel.getByRole("textbox", { name: "Edit Onboarding plan" });
  await input.fill("## Week 1\nPair with an engineer.");
  const save = button(panel, "Save");
  for (const control of [button(panel, "Close"), save]) {
    expect(
      await control.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const target = node.closest("[data-slot=artifact-target]");
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return node.contains(hit) && target?.parentElement === document.body;
      }),
    ).toBe(true);
  }
  await save.click();
  await expect(panel.getByText("Pair with an engineer.")).toBeVisible();
  await button(panel, "Close").click();
  await expect(card).toBeFocused();
});

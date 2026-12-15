import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("search, sorting, and page selection work together", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  const grid = page.locator('[data-slot="data-grid"]').first();
  const search = grid.getByRole("searchbox", { name: "Search users" });
  const selectionHeader = grid.getByRole("columnheader").first();

  await expect(grid.getByRole("button", { name: "Add user" })).toHaveCount(0);
  await expect
    .poll(() =>
      selectionHeader.evaluate(
        (element) => getComputedStyle(element).borderInlineEndWidth,
      ),
    )
    .toBe("0px");
  await search.fill("John Smith");
  await expect(grid.getByRole("row")).toHaveCount(2);
  await expect(grid.getByRole("row").nth(1)).toContainText("John Smith");

  await search.fill("");
  const nameHeader = grid.getByRole("columnheader", { name: /Sort by Name/ });
  await grid.getByRole("button", { name: "Sort by Name" }).click();
  await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
  await expect(grid.getByRole("row").nth(1)).toContainText("Alex Kim");

  await grid.getByRole("checkbox", { name: "Select all rows on this page" }).click();
  await expect(grid.getByText("8 rows selected")).toBeVisible();
  await expect(
    grid.getByRole("checkbox", {
      name: "Select John Smith. This user cannot be changed.",
    }),
  ).toBeDisabled();
});

test("column controls support keyboard resizing and visibility", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  const grid = page.locator('[data-slot="data-grid"]').first();
  const nameHeader = grid.getByRole("columnheader", { name: /Sort by Name/ });
  const resizeHandle = grid.getByRole("separator", {
    name: "Resize Name column",
  });
  const widthBefore = await nameHeader.evaluate((element) =>
    element.getBoundingClientRect().width,
  );

  await resizeHandle.focus();
  await expect(resizeHandle).toHaveAttribute("aria-valuemin", "170");
  await expect(resizeHandle).toHaveAttribute("aria-valuemax");
  await expect(resizeHandle).toHaveAttribute("aria-valuetext", /\d+ pixels/);
  const valueBefore = Number(await resizeHandle.getAttribute("aria-valuenow"));
  await resizeHandle.press("ArrowRight");
  await expect
    .poll(() =>
      nameHeader.evaluate((element) => element.getBoundingClientRect().width),
    )
    .toBeGreaterThan(widthBefore);
  await expect
    .poll(async () => Number(await resizeHandle.getAttribute("aria-valuenow")))
    .toBeGreaterThan(valueBefore);

  const widthAfterKeyboardResize = await nameHeader.evaluate((element) =>
    element.getBoundingClientRect().width,
  );
  const resizeBounds = await resizeHandle.boundingBox();
  if (!resizeBounds) throw new Error("Name resize handle is not visible");

  await page.mouse.move(
    resizeBounds.x + resizeBounds.width / 2,
    resizeBounds.y + resizeBounds.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(resizeBounds.x + 48, resizeBounds.y + 4, {
    steps: 5,
  });
  await page.mouse.up();

  await expect
    .poll(() =>
      nameHeader.evaluate((element) => element.getBoundingClientRect().width),
    )
    .toBeGreaterThan(widthAfterKeyboardResize);
  const widthAfterPointerResize = await nameHeader.evaluate((element) =>
    element.getBoundingClientRect().width,
  );
  await page.mouse.move(resizeBounds.x + 140, resizeBounds.y + 4);
  await expect
    .poll(() =>
      nameHeader.evaluate((element) => element.getBoundingClientRect().width),
    )
    .toBe(widthAfterPointerResize);
  await expect(resizeHandle).not.toHaveAttribute("data-resizing", "true");
  await expect(grid.getByRole("columnheader").nth(1)).toContainText("Name");

  const emailHeader = grid.getByRole("columnheader", { name: /Sort by Email/ });
  await emailHeader
    .locator('[data-slot="data-grid-column-drag-region"]')
    .dragTo(nameHeader.locator('[data-slot="data-grid-column-drag-region"]'));
  await expect(grid.getByRole("columnheader").nth(1)).toContainText("Email");

  await grid.getByRole("button", { name: "Columns" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Email" }).click();
  await expect(
    grid.getByRole("columnheader", { name: /Sort by Email/ }),
  ).toBeHidden();
});

test("Tab saves an edited value and moves to the next cell", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  await page
    .getByText("data-grid-editing", { exact: true })
    .scrollIntoViewIfNeeded();
  const grid = page.getByRole("table", { name: "Editable projects" });
  const projectCell = grid.getByRole("cell", { name: "Account migration" });

  await projectCell.press("F2");
  const keyboardEditor = grid.getByRole("textbox", { name: "Edit Project" });
  await expect(keyboardEditor).toBeFocused();
  await keyboardEditor.press("Escape");
  await expect(projectCell).toBeFocused();
  await projectCell.dblclick();
  const editor = grid.getByRole("textbox", { name: "Edit Project" });
  await editor.fill("Account transfer");
  await editor.press("Tab");

  await expect(grid.getByRole("cell", { name: "Account transfer" })).toBeVisible();
  await expect(grid.getByRole("cell", { name: "Sarah Chen" })).toBeFocused();
});

test("choosing a status saves without save or cancel buttons", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  await page
    .getByText("data-grid-editing", { exact: true })
    .scrollIntoViewIfNeeded();
  const grid = page.getByRole("table", { name: "Editable projects" });
  const firstRow = grid.getByRole("row").nth(1);

  await firstRow.getByRole("cell", { name: "Active" }).dblclick();
  await expect(firstRow.getByRole("button", { name: "Save" })).toHaveCount(0);
  await expect(firstRow.getByRole("button", { name: "Cancel" })).toHaveCount(0);
  await firstRow.getByRole("combobox", { name: "Edit status" }).click();
  await page.getByRole("option", { name: "Paused" }).click();

  await expect(firstRow.getByRole("cell", { name: "Paused" })).toBeVisible();
});

test("right-aligned headers align with their cell values", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  await page
    .getByText("data-grid-editing", { exact: true })
    .scrollIntoViewIfNeeded();
  const table = page.getByRole("table", { name: "Editable projects" });
  const alignmentDifference = await table.evaluate((element) => {
    const header = element.querySelector(
      '[aria-label="Sort by Budget"]',
    )?.closest("th");
    const sortIndicator = header?.querySelector("svg");
    const valueCell = element.querySelector("tbody tr td:last-child");
    if (!sortIndicator || !valueCell) return Number.POSITIVE_INFINITY;

    const valueRange = document.createRange();
    valueRange.selectNodeContents(valueCell);
    return Math.abs(
      sortIndicator.getBoundingClientRect().right -
        valueRange.getBoundingClientRect().right,
    );
  });

  expect(alignmentDifference).toBeLessThan(1);
  await table
    .getByRole("button", { name: "Column options for Budget" })
    .focus();
  await expect(
    table.getByRole("button", { name: "Column options for Budget" }),
  ).toBeFocused();
});

test("empty states use Empty and stay centered in the visible viewport", async ({
  page,
}) => {
  await page.goto("/docs/product/data-grid");

  await page
    .getByText("data-grid-controlled", { exact: true })
    .scrollIntoViewIfNeeded();
  const controlledTable = page.getByRole("table", {
    name: "Server-controlled users",
  });
  const controlledGrid = controlledTable.locator(
    'xpath=ancestor::*[@data-slot="data-grid"]',
  );
  await controlledGrid
    .getByRole("searchbox", { name: "Search users" })
    .fill("sae");

  const filteredEmpty = controlledTable.locator('[data-slot="empty"]');
  await expect(filteredEmpty).toContainText("No matching rows");
  await expect(
    filteredEmpty.locator('[data-slot="empty-content"]'),
  ).toContainText("Clear filters");
  const tableContainer = controlledTable.locator(
    'xpath=ancestor::*[@data-slot="table-container"]',
  );
  await tableContainer.evaluate((element) => {
    element.scrollLeft = 240;
  });
  await expect
    .poll(() =>
      controlledTable.evaluate((table) => {
        const empty = table.querySelector('[data-slot="empty"]');
        const viewport = table.closest('[data-slot="data-grid-viewport"]');
        if (!empty || !viewport) return Number.POSITIVE_INFINITY;
        const emptyRect = empty.getBoundingClientRect();
        const viewportRect = viewport.getBoundingClientRect();
        return Math.abs(
          emptyRect.left + emptyRect.width / 2 -
            (viewportRect.left + viewportRect.width / 2),
        );
      }),
    )
    .toBeLessThan(1);

  await page
    .getByText("data-grid-states", { exact: true })
    .scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Empty", exact: true }).click();
  const customTable = page.getByRole("table", {
    name: "User loading states",
  });
  const customEmpty = customTable.locator('[data-slot="empty"]');
  await expect(customEmpty).toContainText("No users yet");
  await expect
    .poll(() =>
      customTable.evaluate((table) => {
        const empty = table.querySelector('[data-slot="empty"]');
        const viewport = table.closest('[data-slot="data-grid-viewport"]');
        if (!empty || !viewport) return Number.POSITIVE_INFINITY;
        const emptyRect = empty.getBoundingClientRect();
        const viewportRect = viewport.getBoundingClientRect();
        return Math.abs(
          emptyRect.left + emptyRect.width / 2 -
            (viewportRect.left + viewportRect.width / 2),
        );
      }),
    )
    .toBeLessThan(1);
});

test("virtualization keeps the rendered row count bounded", async ({ page }) => {
  await page.goto("/docs/product/data-grid");

  await page
    .getByText("data-grid-virtualized", { exact: true })
    .scrollIntoViewIfNeeded();
  const grid = page.getByRole("table", { name: "Application logs" });
  const viewport = grid.locator(
    'xpath=ancestor::*[@data-slot="data-grid-viewport"]',
  );
  const header = grid.getByRole("row").first();
  await expect(grid).toBeVisible();
  await expect(grid).toHaveAttribute("aria-rowcount", "10001");
  await expect(header).toHaveAttribute("aria-rowindex", "1");
  await expect.poll(() => grid.getByRole("row").count()).toBeGreaterThan(1);
  expect(await grid.getByRole("row").count()).toBeLessThan(40);

  await viewport.evaluate((element) => {
    element.scrollTop = 500;
  });
  await expect
    .poll(() =>
      header.evaluate((element) => {
        const viewport = element.closest('[data-slot="data-grid-viewport"]');
        if (!viewport) return Number.POSITIVE_INFINITY;
        return Math.abs(
          element.getBoundingClientRect().top -
            viewport.getBoundingClientRect().top,
        );
      }),
    )
    .toBeLessThan(1);

  const visibleDataRows = grid.locator("tbody tr[aria-rowindex]");
  await expect.poll(() => visibleDataRows.count()).toBeGreaterThan(0);
  const renderedIndexes = await visibleDataRows.evaluateAll((rows) =>
    rows.map((row) => Number(row.getAttribute("aria-rowindex"))),
  );
  expect(Math.max(...renderedIndexes)).toBeGreaterThan(2);
  expect(Math.max(...renderedIndexes)).toBeLessThanOrEqual(10001);
  expect(renderedIndexes).toEqual([...renderedIndexes].sort((a, b) => a - b));
});

test("docs page has no serious axe violations", async ({ page }) => {
  await page.goto("/docs/product/data-grid");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag21a", "wcag22aa"])
    .analyze();
  const critical = results.violations.filter((violation) =>
    ["critical", "serious"].includes(violation.impact ?? ""),
  );

  expect(
    critical.map((violation) => `${violation.id}: ${violation.nodes.length} nodes`),
  ).toEqual([]);
});

test("pinning keeps each header over its values and yields space on small panels", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  await grid.getByRole("button", { name: "Column options for Email" }).click();
  await page.getByRole("menuitem", { name: "Pin left" }).click();
  const headers = grid.getByRole("columnheader");
  const firstRow = grid.getByRole("row").nth(1);
  await expect(headers.nth(1)).toContainText("Email");
  await expect(firstRow.getByRole("cell").nth(1)).toContainText("@");
  await expect(headers.nth(1)).toHaveCSS("position", "sticky");
  await grid.evaluate(el => { el.style.width = "280px"; });
  await expect(headers.nth(1)).not.toHaveCSS("position", "sticky");
  await grid.evaluate(el => { el.style.removeProperty("width"); });
  await expect(headers.nth(1)).toHaveCSS("position", "sticky");

  await page.setViewportSize({ width: 360, height: 760 });
  await expect(grid.getByRole("columnheader", { name: /Revenue/ })).toHaveCount(0);
  const headerWidth = () => headers.evaluateAll(elements =>
    elements.reduce((width, element) => width + element.getBoundingClientRect().width, 0)
  );
  await expect.poll(headerWidth).toBeLessThan(850);
  const visibleButtonRows = await grid.getByRole("button", { name: /^(Add filter|Columns|Export CSV)$/ })
    .evaluateAll(buttons => buttons.map(button => Math.round(button.getBoundingClientRect().top)));
  expect(visibleButtonRows).toHaveLength(3);
  expect(new Set(visibleButtonRows).size).toBe(1);
});

test("page keys keep the focused column and move by a viewport", async ({page}) => {
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  const first = grid.locator('[data-grid-row-index="0"][data-grid-column-index="1"]');
  await first.press("PageDown");
  await expect(grid.locator('[data-grid-column-index="1"]:focus')).not.toHaveAttribute("data-grid-row-index", "0");
  await page.keyboard.press("PageUp");
  await expect(first).toBeFocused();
});

test("focus reveals controls behind pinned columns", async ({page}) => {
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  const viewport = grid.locator('[data-slot="data-grid-viewport"]');
  await grid.getByRole("button", {name: "Column options for Email"}).click();
  await page.getByRole("menuitem", {name: "Pin left"}).click();
  const pinned = grid.getByRole("columnheader").nth(1);
  await expect(pinned).toHaveCSS("position", "sticky");
  const sort = grid.getByRole("button", {name: "Sort by Name"});
  await viewport.evaluate(el => { el.scrollLeft = 140 });
  await sort.focus();
  await expect.poll(async () => {
    const left = (await sort.boundingBox())!.x;
    const fixed = (await pinned.boundingBox())!;
    return left - fixed.x - fixed.width;
  }).toBeGreaterThanOrEqual(-1);
});

test("right-to-left column resizing follows the visible edge", async ({ page }) => {
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  await grid.evaluate((element) => element.setAttribute("dir", "rtl"));
  const handle = grid.getByRole("separator", { name: "Resize Name column" });
  const start = Number(await handle.getAttribute("aria-valuenow"));
  await handle.press("ArrowLeft");
  await expect(handle).toHaveAttribute("aria-valuenow", String(start + 8));
  const bounds = (await handle.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x - 24, bounds.y + bounds.height / 2, {steps: 6});
  await page.mouse.up();
  expect(Number(await handle.getAttribute("aria-valuenow"))).toBeGreaterThan(start + 8);
});

test("dragging forward moves one slot and skips fixed columns", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  const header = (name: string) => grid.getByRole("columnheader", { name: new RegExp(`Sort by ${name}`) })
    .locator('[data-slot="data-grid-column-drag-region"]');
  await header("Name").dragTo(header("Email"));
  await expect(grid.getByRole("columnheader").nth(1)).toContainText("Email");
  await expect(grid.getByRole("columnheader").nth(2)).toContainText("Name");
  await grid.getByRole("button", { name: "Column options for Email" }).click();
  await expect(page.getByRole("menuitem", { name: "Move left" })).toBeDisabled();
});

test("reorder commands respect hidden columns and pinned groups", async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 932 });
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  const menu = (name: string) => grid.getByRole("button", { name: `Column options for ${name}` });
  await menu("Role").press("Enter");
  await expect(page.getByRole("menuitem", { name: "Move right" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const name of ["Status", "Email"]) {
    await menu(name).click();
    await page.getByRole("menuitem", { name: "Pin left" }).click();
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
  await expect(grid.getByRole("columnheader").nth(1)).toContainText("Status");
  await menu("Email").click();
  await page.getByRole("menuitem", { name: "Move left" }).click();
  await expect(grid.getByRole("columnheader").nth(1)).toContainText("Email");
  await expect(grid.getByRole("columnheader").nth(2)).toContainText("Status");
});

test("a breakpoint that hides an open column menu keeps keyboard focus in the grid", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/docs/product/data-grid");
  const grid = page.locator('[data-slot="data-grid"]').first();
  await grid.getByRole("button", { name: "Column options for Created" }).press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.setViewportSize({ width: 480, height: 760 });
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(grid.locator('[data-slot="data-grid-viewport"]')).toBeFocused();
});

test("closing a menu after narrowing the grid brings its trigger back into view", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/docs/product/data-grid");
  const example = page.locator('[data-component-preview="data-grid-states"]');
  await example.scrollIntoViewIfNeeded();
  const trigger = example.getByRole("button", { name: "Column options for Role" }).first();
  await trigger.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.setViewportSize({ width: 584, height: 692 });
  await expect(page.getByRole("menu")).toBeInViewport({ ratio: 0.98 });
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toBeInViewport({ ratio: 0.95 });
});

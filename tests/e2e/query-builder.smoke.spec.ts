import { expect, test, type Locator, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

const docsPage = "/docs/product/query-builder"

async function mountPreview(page: Page, name: string): Promise<Locator> {
  const preview = page.locator(`[data-component-preview="${name}"]`)
  await page.mouse.move(700, 400)
  for (let i = 0; i < 120; i += 1) {
    if ((await preview.locator('[data-slot="query-builder"], [data-slot="filter-bar"], button').count()) > 0) {
      await preview.scrollIntoViewIfNeeded()
      return preview
    }
    await page.mouse.wheel(0, 400)
    await page.waitForTimeout(120)
  }
  throw new Error(`preview "${name}" did not mount`)
}

async function choose(page: Page, select: Locator, option: string) {
  await select.click()
  await page.getByRole("option", { name: option, exact: true }).click()
}

test.describe("Query Builder touch targets", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 600 } })

  test("enlarged text keeps duplicate and remove independent", async ({ page }) => {
    await page.goto(docsPage)
    await page.addStyleTag({ content: "html { font-size: 20px !important }" })
    const preview = await mountPreview(page, "query-builder-demo")
    const rows = preview.locator('[data-slot="query-builder-condition"]')
    await expect(rows).toHaveCount(3)
    await preview.getByRole("button", { name: "Duplicate condition 2.1" }).tap()
    await expect(rows).toHaveCount(4)
    await expect(preview.getByRole("spinbutton", { name: "Value for condition 2.2" })).toHaveValue("1000")
    await rows.nth(2).getByRole("button", { name: /remove/i }).tap()
    await expect(rows).toHaveCount(3)
  })
})

test.describe("Query Builder docs previews", () => {
  test("a nested query filters orders, and switching a group to or widens it", async ({ page }) => {
    await page.goto(docsPage)
    const preview = await mountPreview(page, "query-builder-demo")
    const builder = preview.getByRole("group", { name: "Order conditions" })

    await expect(preview.getByText("4 of 10 orders match")).toBeVisible()
    await expect(builder.getByRole("group", { name: "Group 2, match any" })).toBeVisible()
    await expect(builder.getByRole("combobox", { name: "Field for condition 2.1" })).toHaveText("Amount")
    await expect(builder.getByRole("spinbutton", { name: "Value for condition 2.1" })).toHaveValue("1000")

    await choose(page, builder.getByRole("combobox", { name: "How the conditions join" }), "or")
    await expect(preview.getByText("7 of 10 orders match")).toBeVisible()

    const results = await new AxeBuilder({ page }).include('[data-component-preview="query-builder-demo"]').analyze()
    expect(results.violations).toEqual([])
  })

  test("multi-select values expose one accessible option per item", async ({ page }) => {
    await page.goto(docsPage)
    const preview = await mountPreview(page, "query-builder-demo")
    await preview.getByRole("combobox", { name: "Value for condition 1" }).click()
    const list = page.getByRole("listbox")
    await expect(list.getByRole("option", { selected: true })).toHaveCount(2)
    const results = await new AxeBuilder({ page }).include('[role="listbox"]').analyze()
    expect(results.violations).toEqual([])
    await list.getByRole("option", { name: "Active", exact: true }).click()
    await expect(list.getByRole("option", { selected: true })).toHaveCount(1)
  })

  test("duplicating a nested rule inserts a focused, independent copy", async ({page}) => {
    await page.goto(docsPage)
    const preview = await mountPreview(page, "query-builder-demo")
    await preview.getByRole("button", {name: "Duplicate condition 2.1"}).click()
    await expect(preview.getByRole("combobox", {name: "Field for condition 2.2"})).toBeFocused()
    const copy = preview.getByRole("spinbutton", {name: "Value for condition 2.2"})
    await expect(copy).toHaveValue("1000")
    await copy.fill("400")
    await expect(preview.getByRole("spinbutton", {name: "Value for condition 2.1"})).toHaveValue("1000")
  })

  test("adding and removing by keyboard keeps focus in the builder", async ({ page }) => {
    await page.goto(docsPage)
    const preview = await mountPreview(page, "query-builder-demo")
    const builder = preview.getByRole("group", { name: "Order conditions" })
    const group = builder.getByRole("group", { name: "Group 2, match any" })

    // Add a condition inside the group: focus lands on its field select.
    await group.getByRole("button", { name: "Add condition" }).focus()
    await page.keyboard.press("Enter")
    const field = builder.getByRole("combobox", { name: "Field for condition 2.3" })
    await expect(field).toBeFocused()

    // Change it to Customer contains "labs" by keyboard.
    await page.keyboard.press("Enter")
    await page.getByRole("option", { name: "Customer" }).press("Enter")
    await expect(field).toHaveText("Customer")
    const value = builder.getByRole("textbox", { name: "Value for condition 2.3" })
    await value.fill("labs")
    await expect(preview.getByText("5 of 10 orders match")).toBeVisible()

    // Removing it returns focus to the condition before it.
    await builder.getByRole("button", { name: "Remove condition 2.3" }).click()
    await expect(builder.getByRole("combobox", { name: "Field for condition 2.2" })).toBeFocused()

    // Removing the group moves focus to the condition before it.
    await builder.getByRole("button", { name: "Remove group 2" }).click()
    await expect(builder.getByRole("combobox", { name: "Field for condition 1" })).toBeFocused()
    await expect(preview.getByText("7 of 10 orders match")).toBeVisible()
    await expect(builder.getByRole("button", { name: "Add group" })).toBeVisible()
  })

  test("Filter Bar opens in advanced mode and only returns while the query fits", async ({ page }) => {
    await page.goto(docsPage)
    const preview = await mountPreview(page, "query-builder-filter-bar")
    const advanced = preview.getByRole("button", { name: "Advanced" })

    await expect(advanced).toHaveAttribute("aria-pressed", "false")
    await advanced.click()
    const builder = preview.getByRole("group", { name: "Advanced order filter" })
    await expect(builder.getByRole("combobox", { name: "Field for condition 1" })).toHaveText("Status")

    await builder.getByRole("button", { name: "Add condition" }).first().click()
    await choose(page, builder.getByRole("combobox", { name: "Field for condition 2" }), "Category")
    // An empty condition is dropped when switching back, so it never blocks the switch.
    await choose(page, builder.getByRole("combobox", { name: "How the conditions join" }), "or")
    await expect(advanced).toBeEnabled()
    await builder.getByRole("combobox", { name: "Value for condition 2" }).click()
    await page.getByRole("option", { name: "Design" }).click()
    await page.keyboard.press("Escape")
    await expect(advanced).toBeDisabled()
    await expect(preview.getByText(/stays in advanced mode/)).toBeVisible()

    await choose(page, builder.getByRole("combobox", { name: "How the conditions join" }), "and")
    await expect(advanced).toBeEnabled()
    await advanced.click()
    await expect(builder).toBeHidden()
    // Active and Design: two orders.
    await expect(preview.getByText("2 of 10 orders")).toBeVisible()

    const results = await new AxeBuilder({ page }).include('[data-component-preview="query-builder-filter-bar"]').analyze()
    expect(results.violations).toEqual([])
  })
})

test("nested conditions keep their controls inside a narrow panel", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(docsPage)
  const preview = await mountPreview(page, "query-builder-demo")
  const rows = preview.locator('[data-slot="query-builder-condition"]')
  await expect(rows).toHaveCount(3)
  for (const row of await rows.all()) {
    expect(await row.evaluate((node) => {
      const box = node.getBoundingClientRect()
      return [...node.querySelectorAll("button, input[data-slot=input]")].every((control) => {
        const rect = control.getBoundingClientRect()
        return rect.width >= 24 && rect.left >= box.left && rect.right <= box.right
      })
    })).toBe(true)
  }
})

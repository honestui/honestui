import { prepareClipboard, fileDrag } from "./fixtures/product-browser"
import path from "node:path"

import { expect, test as base, type Page } from "@playwright/test"
import { build } from "esbuild"

/** Cases the docs previews do not cover, bundled once and mounted on an otherwise empty page. */
const test = base.extend<object, { bundle: string }>({
  bundle: [
    async ({}, provide) => {
      const result = await build({
        entryPoints: [path.resolve("tests/e2e/fixtures/component-bugs-product.tsx")],
        bundle: true,
        write: false,
        outdir: "out",
        format: "iife",
        jsx: "automatic",
        define: { "process.env.NODE_ENV": '"development"', "process.env": "{}" },
        loader: { ".css": "empty", ".png": "empty", ".svg": "empty", ".woff2": "empty" },
        logLevel: "silent",
      })
      await provide(result.outputFiles.find((file) => file.path.endsWith(".js"))!.text)
    },
    { scope: "worker", timeout: 120_000 },
  ],
})

let pageErrors: string[] = []

async function open(page: Page, bundle: string, name?: string) {
  pageErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  // Any page that loads the component styles.
  const source = await (await page.request.get("/examples/analytics-dashboard")).text()
  const styles = [...new Set(source.match(/\/_next\/static\/[^"\\]+\.css[^"\\]*/g) ?? [])]
  await page.route("**/__component-bugs__", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><head>${styles
        .map((href) => `<link rel="stylesheet" href="${href}">`)
        .join("")}</head><body><main id="root" style="padding:24px;max-width:800px"></main></body></html>`,
    })
  )
  await page.goto("/__component-bugs__")
  await page.addScriptTag({ content: bundle })
  if (name) await page.evaluate((id) => (window as never as { mountCase: (id: string) => void }).mountCase(id), name)
}

test.afterEach(() => expect(pageErrors).toEqual([]))

for (const action of ["cancel", "replace"]) {
  test(`late reveal stays masked after ${action}`, async ({ page, bundle }) => {
    await open(page, bundle, "deferredSecret")
    const show = page.getByRole("button", { name: "Show First" })
    await show.press("Enter")
    await expect(show).toHaveAttribute("aria-busy", "true")
    if (action === "cancel") await show.press("Escape")
    else await page.getByRole("button", { name: "Change row" }).click()
    await page.getByRole("button", { name: "Finish loading" }).click()
    await expect(page.getByText("complete", { exact: true })).toBeVisible()
    const current = page.getByRole("button", { name: action === "cancel" ? "Show First" : "Show Second" })
    await expect(current).toHaveAttribute("aria-pressed", "false")
    await expect(page.locator('[data-slot="secret-row-value"]')).not.toContainText("First_value")
    await current.press("Enter")
    await expect(current).toHaveAttribute("aria-busy", "true")
  })
}

test("secret row copies and shows the rotated value", async ({ page, browserName, bundle }) => {
  await prepareClipboard(page, browserName)
  await open(page, bundle, "secret")
  await page.getByRole("button", { name: "Rotate Server" }).click()
  await page.locator('[data-slot="secret-row-panel"] button').last().click()
  await page.getByRole("button", { name: "Done" }).click()
  await page.getByRole("button", { name: "Copy Server" }).click()
  await expect(page.getByRole("status")).toHaveText("Copied to clipboard.")
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("sk_new_value_0002")
  await page.getByRole("button", { name: "Show Server" }).click()
  await expect(page.locator('[data-slot="secret-row-value"]')).toHaveText("sk_new_value_0002")
})

test("the pending button follows its row when inputs are recreated", async ({ page, bundle }) => {
  await open(page, bundle, "sharedAction")
  const north = page.getByRole("button", { name: "Save North" })
  const south = page.getByRole("button", { name: "Save South" })
  const width = (await south.boundingBox())!.width
  await south.click()
  const pending = page.getByRole("button", { name: "Saving" })
  await expect(pending).toHaveAttribute("aria-busy", "true")
  await expect(north).toHaveAttribute("aria-disabled", "true")
  expect((await pending.boundingBox())!.width).toBeGreaterThanOrEqual(width)
  await page.getByRole("button", { name: "Cancel" }).click()
  await expect(south).toBeEnabled()
  await expect(north).toBeEnabled()
})

test("a parent closing the picker drops the uncommitted date range", async ({ page, bundle }) => {
  await open(page, bundle, "dates")
  const trigger = page.getByRole("button", { name: "Report period" })
  await trigger.click()
  await page.getByRole("button", { name: "May", exact: true }).click()
  await expect(trigger).toContainText("May")
  // Invoke the parent directly so no outside pointer event dismisses the popover.
  await page.getByText("Close from parent").evaluate((el) => (el as HTMLButtonElement).click())
  await expect(trigger).toContainText("Select date range")
  await expect(page.locator("output")).toHaveText("empty")
  await trigger.click()
  await expect(page.getByRole("button", { name: "Apply" })).toBeDisabled()
})

test("date range picker clears through Apply, from the keyboard, and disables presets outside the limits", async ({ page, browserName, bundle }) => {
  await open(page, bundle, "dates")
  const trigger = page.getByRole("button", { name: "Report period" })
  const pick = async () => {
    await trigger.click()
    await page.getByRole("button", { name: "May", exact: true }).click()
    await page.getByRole("button", { name: "Apply" }).click()
    await expect(page.locator("output")).toHaveText("set")
  }
  await pick()
  await trigger.click()
  await expect(page.getByRole("button", { name: "Last year" })).toBeDisabled()
  await page.getByRole("button", { name: "Clear", exact: true }).click()
  await page.getByRole("button", { name: "Apply" }).click()
  await expect(page.locator("output")).toHaveText("empty")
  await expect(trigger).toContainText("Select date range")

  await pick()
  await expect(trigger).toBeFocused()
  await page.keyboard.press(browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab")
  await expect(page.getByRole("button", { name: "Clear date range" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("output")).toHaveText("empty")
  await expect(trigger).toBeFocused()

  const padding = await page
    .getByTestId("read-only")
    .locator('[data-slot="date-range-trigger"]')
    .evaluate((element) => getComputedStyle(element).paddingInlineStart)
  expect(padding).toBe(await trigger.evaluate((element) => getComputedStyle(element).paddingInlineStart))
  expect(parseFloat(padding)).toBeGreaterThan(0)
})

test("permission matrix leaves modified letters to the browser", async ({ page, bundle }) => {
  await open(page, bundle, "matrix")
  const cell = page.locator('[data-matrix-pos="1:1"]')
  const state = () => cell.getAttribute("data-value")
  await cell.focus()
  const before = await state()
  for (const keys of ["Control+a", "Meta+a", "Alt+d", "Control+d"]) {
    await cell.dispatchEvent("keydown", {
      key: keys.at(-1),
      ctrlKey: keys.startsWith("Control"),
      metaKey: keys.startsWith("Meta"),
      altKey: keys.startsWith("Alt"),
      bubbles: true,
    })
    expect(await state()).toBe(before)
  }
  await page.keyboard.press("a")
  await expect.poll(state).not.toBe(before)
})

test("data grid comparisons skip empty cells", async ({ page, bundle }) => {
  await open(page, bundle)
  const matches = (operator: string, value: unknown, cell: unknown) =>
    page.evaluate(
      ([op, filter, content]) =>
        (window as never as { filterMatches: (...args: unknown[]) => boolean }).filterMatches(op, filter, content ?? (content === null ? null : undefined)),
      [operator, value, cell] as const
    )
  for (const cell of [null, undefined, ""]) {
    for (const operator of ["equals", "less-than", "greater-than-or-equal"]) {
      expect(await matches(operator, "0", cell)).toBe(false)
    }
    expect(await matches("before", "2026-01-01", cell)).toBe(false)
    expect(await matches("not-equal", "0", cell)).toBe(true)
    expect(await matches("is-empty", undefined, cell)).toBe(true)
  }
  expect(await matches("equals", "0", 0)).toBe(true)
})

test("data grid keeps focus on the cell after editing", async ({ page, bundle }) => {
  await open(page, bundle, "grid")
  const cell = page.locator('[data-grid-row-index="0"][data-grid-column-index="0"]')
  const input = page.getByRole("textbox", { name: "Edit Name" })
  await cell.focus()
  await page.keyboard.press("Enter")
  await input.fill("Alpha 2")
  await page.keyboard.press("Enter")
  await expect(cell).toHaveText("Alpha 2")
  await expect(cell).toBeFocused()

  await page.keyboard.press("Enter")
  await expect(input).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(cell).toBeFocused()

  await page.keyboard.press("Enter")
  await input.fill("bad")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("alert")).toHaveText("Not saved")
  await expect(input).toBeFocused()
})

test("filter bar keeps an amount when Between changes", async ({ page, bundle }) => {
  await open(page, bundle, "filters")
  await page.locator('[data-slot="filter-bar-trigger"]').click()
  const choose = async (name: string) => {
    await page.getByRole("combobox").first().click()
    await page.getByRole("option", { name, exact: true }).click()
  }
  await choose("Greater than")
  await expect(page.locator("output")).toHaveText('[{"key":"price","operator":"greater-than","value":100}]')
  await expect(page.locator('[data-slot="filter-bar-values"]')).toContainText("Over 100")
  await choose("Between")
  await expect(page.locator("output")).toHaveText('[{"key":"price","operator":"between","value":{"min":100}}]')
})

test("saved views keeps focus through Save and Discard", async ({ page, bundle }) => {
  await open(page, bundle, "views")
  const trigger = page.getByRole("button", { name: /^View: Mine/ })
  const save = page.getByRole("button", { name: "Save", exact: true })
  await save.focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("status")).toContainText(/could|not|fail/i)
  await expect(save).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(save).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.getByRole("button", { name: "Change" }).click()
  await page.getByRole("button", { name: "Discard" }).focus()
  await page.keyboard.press("Enter")
  await expect(trigger).toBeFocused()
})

for (const name of ["uploadSingle", "uploadMultiple"]) {
  test(`file upload reports files dropped over the limit (${name})`, async ({ page, bundle, browserName }) => {
    await open(page, bundle, name)
    const zone = page.locator('[data-slot="file-upload-dropzone"]')
    const files = ["package.json", "tsconfig.json"].map((file) => path.resolve(file))
    const drag = await fileDrag(zone, browserName, files)
    await drag("dragEnter")
    await drag("dragOver")
    await expect(zone).toHaveAttribute("data-dragging", "invalid")
    await expect(page.locator("body")).not.toContainText("undefined")
    await drag("dragOver")
    await drag("drop")
    await expect(page.locator('[data-slot="file-upload-rejected-row"]')).toHaveCount(name === "uploadSingle" ? 1 : 2)
  })
}

test("onboarding checklist names an open step that cannot be ticked", async ({ page, bundle }) => {
  await open(page, bundle, "onboarding")
  await expect(page.getByRole("img", { name: "Not done" })).toHaveCount(1)
  await expect(page.getByRole("img", { name: "Completes on its own when we see it happen" })).toHaveCount(1)
})

test("audit log shows a failed page and retries", async ({ page, bundle }) => {
  await open(page, bundle, "audit")
  const button = page.getByRole("button", { name: "Load older activity" })
  await button.click()
  await expect(page.getByRole("alert")).toHaveText("Older activity could not be loaded. Try again.")
  await button.click()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("csv column mapper shows a failed import and retries", async ({ page, bundle }) => {
  await open(page, bundle, "csv")
  const confirm = page.locator('[data-slot="csv-column-mapper-actions"] button')
  await confirm.click()
  await expect(page.getByRole("alert")).toHaveText("The import could not be started. Try again.")
  await expect(confirm).toBeEnabled()
  await confirm.click()
  await expect(page.locator('[data-slot="csv-column-mapper-problems"]')).toBeHidden()
})

test("query builder keeps generated ids out of the HTML", async ({ page, bundle }) => {
  await open(page, bundle)
  const html = await page.evaluate(() => (window as never as { queryHtml: () => string }).queryHtml())
  expect(html).toContain("Name")
  expect(html).not.toContain("leaf-id")
  expect(html).not.toContain("root-id")
})

test("overflow toolbar leaves page focus alone when it mounts or grows", async ({ page, bundle }) => {
  await open(page, bundle, "toolbar")
  await expect(page.getByRole("button", { name: "More" })).toBeVisible()
  const focused = () => page.evaluate(() => document.activeElement === document.body)
  await page.waitForTimeout(200)
  expect(await focused()).toBe(true)
  await page.evaluate(() => (document.getElementById("bar")!.style.width = "700px"))
  await expect(page.getByRole("button", { name: "More" })).toHaveCount(0)
  expect(await focused()).toBe(true)
})

test("checkpoint says when a restore fails and offers it again", async ({ page, bundle }) => {
  await open(page, bundle, "checkpoint")
  const restore = page.locator('[data-slot="checkpoint-restore"]')
  await restore.click()
  await page.locator('[data-slot="checkpoint-confirm-restore"]').click()
  await expect(page.getByRole("alert")).toHaveText("Could not restore.")
  await expect(restore).toBeFocused()
  await restore.click()
  await page.locator('[data-slot="checkpoint-confirm-restore"]').click()
  await expect(restore).toBeVisible()
  await expect(page.getByRole("alert")).toHaveCount(0)
})

test("records table keeps the generated mark in sortable headers", async ({ page, bundle }) => {
  await open(page, bundle, "records")
  await expect(page.getByRole("columnheader", { name: /^Risk.*Generated/ })).toBeVisible()
  await expect(page.getByRole("button", { name: "Risk", exact: true })).toBeVisible()
  await expect(page.getByRole("columnheader", { name: "Supplier" })).not.toContainText("Generated")
})

test("agent handoff announces its status and shows a reason without context", async ({ page, bundle }) => {
  await open(page, bundle, "handoff")
  await page.getByRole("button", { name: "Context" }).click()
  await expect(page.getByText("Needs billing tools.")).toBeVisible()
  await expect(page.getByRole("status")).toHaveText(["Handing off to Billing", "Handing off to Billing"])
  await page.getByRole("button", { name: "Accept" }).click()
  await expect(page.getByRole("status")).toHaveText(["Handed off to Billing", "Handed off to Billing"])
})

test("input request names the date limits", async ({ page, bundle }) => {
  await open(page, bundle, "input")
  await page.getByRole("button", { name: "Send" }).click()
  await expect(page.getByText("Enter May 10, 2026 or later.")).toBeVisible()
  await expect(page.getByText("Enter May 20, 2026 or earlier.")).toBeVisible()
})

test("a generated tag fits its text inside a card", async ({ page, bundle }) => {
  await open(page, bundle, "tag")
  const box = await page.locator('[data-slot="badge"]').boundingBox()
  expect(box!.width).toBeLessThan(120)
})

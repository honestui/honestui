import path from "node:path"

import { expect, test as base, type Page } from "@playwright/test"
import { build } from "esbuild"

/** Cases the docs previews do not cover, bundled once and mounted on an otherwise empty page. */
const test = base.extend<object, { bundle: string }>({
  bundle: [
    async ({}, provide) => {
      const result = await build({
        entryPoints: [path.resolve("tests/e2e/fixtures/component-bugs-ui.tsx")],
        bundle: true,
        write: false,
        outdir: "out",
        format: "iife",
        jsx: "automatic",
        define: { "process.env.NODE_ENV": '"development"', "process.env": "{}" },
        loader: { ".png": "empty", ".svg": "empty", ".woff2": "empty" },
        logLevel: "silent",
      })
      const text = (extension: string) =>
        result.outputFiles.find((file) => file.path.endsWith(extension))?.text ?? ""
      await provide(
        `document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(text(".css"))} }));${text(".js")}`
      )
    },
    { scope: "worker", timeout: 120_000 },
  ],
})

let pageErrors: string[] = []

async function open(page: Page, bundle: string, name: string) {
  pageErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  const docs = await (await page.request.get("/docs/components/button")).text()
  const styles = [...new Set(docs.match(/\/_next\/static\/[^"\\]+\.css[^"\\]*/g) ?? [])]
  await page.route("**/__component-bugs__", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en" data-theme="light"><head>${styles
        .map((href) => `<link rel="stylesheet" href="${href}">`)
        .join("")}</head><body><main id="root" style="padding:24px;max-width:800px"></main></body></html>`,
    })
  )
  await page.goto("/__component-bugs__")
  await page.addScriptTag({ content: bundle })
  await page.evaluate((id) => (window as never as { mountCase: (id: string) => void }).mountCase(id), name)
}

const css = (page: Page, selector: string, property: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property)

/** The color a token resolves to on this page. */
const token = (page: Page, name: string) =>
  page.evaluate((value) => {
    const probe = document.createElement("i")
    probe.style.color = `var(${value})`
    document.body.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, name)

const disabledText = "--hui-color-foreground-base-disabled"

test.afterEach(() => expect(pageErrors).toEqual([]))

test("each radio in a Field follows its own FieldLabel", async ({ page, bundle }) => {
  await open(page, bundle, "radios")
  await page.getByText("Option c").click()
  await expect(page.getByRole("radio", { name: "Option c" })).toBeChecked()
  await page.getByText("Option b").click()
  await expect(page.getByRole("radio", { name: "Option b" })).toBeChecked()
  const ids = await page.locator("input[type=radio]").evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(new Set(ids).size).toBe(3)
})

test("a combobox in a named Field submits one value", async ({ page, bundle }) => {
  await open(page, bundle, "comboboxForm")
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText("Choose a fruit.")).toBeVisible()
  await expect(page.locator("output")).toHaveText("")
  await page.getByRole("combobox").click()
  await page.getByRole("option", { name: "Banana" }).click()
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.locator("output")).toHaveText('[["fruit","Banana"]]')
})

test("a combobox input inside the popup opens by its trigger", async ({ page, bundle }) => {
  await open(page, bundle, "comboboxPopupInput")
  const trigger = page.getByRole("combobox").or(page.getByRole("button", { name: "Pick" })).first()
  const box = (await trigger.boundingBox())!
  await trigger.click()
  const popup = page.locator('[data-slot="combobox-popup"]')
  await expect(popup).toBeVisible()
  await expect
    .poll(async () => {
      const popupBox = (await popup.boundingBox())!
      return [Math.abs(popupBox.y - (box.y + box.height) - 4) < 3, Math.abs(popupBox.x - box.x) < 120]
    })
    .toEqual([true, true])
  await page.getByPlaceholder("Search").fill("ch")
  await expect(page.getByRole("option")).toHaveText(["Cherry"])
})

test("a plain form shows FieldError on submit, and for an invalid Field", async ({ page, bundle }) => {
  await open(page, bundle, "form")
  await expect(page.getByText("That team is taken.")).toBeVisible()
  await expect(page.getByText("Enter your email.")).toHaveCount(0)
  await page.getByRole("button", { name: "Save" }).click()
  await expect(page.getByText("Enter your email.")).toBeVisible()
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true")
  await page.getByLabel("Email").fill("a@b.co")
  await expect(page.getByText("Enter your email.")).toHaveCount(0)
})

test("progress text follows its range", async ({ page, bundle }) => {
  await open(page, bundle, "progress")
  const bar = (name: string) => page.getByRole("progressbar", { name })
  await expect(bar("Upload")).toHaveAttribute("aria-valuetext", "62%")
  await expect(bar("Upload").locator('[data-slot="progress-value"]')).toHaveText("62%")
  await expect(bar("Level").locator('[data-slot="progress-value"]')).toHaveText("50% (15)")
  await expect(bar("Steps")).toHaveAttribute("aria-valuetext", "3")
  await expect(bar("Wait")).toHaveAttribute("aria-valuetext", "indeterminate progress")
  await expect(bar("Wait").locator('[data-slot="progress-value"]')).toHaveText("")
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuetext", "62%")
})

test("a vertical navigation menu stacks its items", async ({ page, bundle }) => {
  await open(page, bundle, "nav")
  await expect(page.locator('[data-slot="navigation-menu-list"]')).toHaveCSS("flex-direction", "column")
})

test("custom kanban keeps the pickup offset, moves to empty columns and preserves controlled fields", async ({ page, bundle }) => {
  await open(page, bundle, "customKanban")
  const press = page.getByRole("group", { name: "Print" })
  const ship = page.getByRole("group", { name: "Shipping" })
  await press.getByText("Add copy").first().click()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(press.getByText("Poster · 41")).toBeVisible()
  const poster = page.locator(".kanban-list__card").filter({ hasText: "Poster" })
  const box = (await poster.boundingBox())!
  const empty = (await ship.getByText("Ready for Shipping").boundingBox())!
  const x = empty.x + 15, y = empty.y + 10
  await page.mouse.move(box.x + 20, box.y + 14)
  await page.mouse.down()
  await page.mouse.move(x, y, { steps: 8 })
  const lifted = (await poster.boundingBox())!
  expect(Math.abs(lifted.x - x + 20)).toBeLessThan(1)
  expect(Math.abs(lifted.y - y + 14)).toBeLessThan(1)
  expect(lifted.width).toBe(box.width)
  await page.mouse.up()
  await expect(ship.getByText("Poster · 41")).toBeVisible()
  await expect(press.getByText("Print (1)")).toBeVisible()
  await expect(page.getByText("56 copies")).toBeVisible()
  await ship.getByRole("button", { name: "Add to Shipping" }).click()
  await expect(ship.getByText("Flyer · 1")).toBeVisible()
  await expect(page.getByRole("dialog")).toHaveCount(0)
  expect(pageErrors).toEqual([])
})

test("kanban lists have their own ids, follow RTL, and put a cancelled card back", async ({ page, bundle }) => {
  await open(page, bundle, "kanban")
  const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(new Set(ids).size).toBe(ids.length)
  const moves = () => page.evaluate(() => (window as never as { moves?: string[] }).moves ?? [])

  const card = (board: string) => page.getByRole("region", { name: board }).getByRole("button", { name: /^Ava/ })
  await card("First").focus()
  await page.keyboard.press("ArrowRight")
  expect(await moves()).toEqual([])
  await page.keyboard.press("ArrowLeft")
  expect(await moves()).toEqual(["called"])

  await card("Second").scrollIntoViewIfNeeded()
  const box = (await card("Second").boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 320, box.y + 30, { steps: 6 })
  await page.evaluate(() => window.dispatchEvent(new PointerEvent("pointercancel")))
  await expect(page.getByRole("region", { name: "Second" }).getByText("Ava Rodriguez returned to To call.")).toBeAttached()
  await page.mouse.up()
  expect(await moves()).toEqual(["called"])
})

test("kanban navigation, lead details and layouts share the same order", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "kanban")
  const board = page.getByRole("region", { name: "Second" })
  const button = (name: string | RegExp) => board.getByRole("button", { name })
  const stage = (name: string) => board.getByRole("group", { name, exact: true })
  await board.scrollIntoViewIfNeeded()
  await expect(stage("Trial booked")).toBeInViewport({ ratio: 0.99 })
  await button("Scroll right").click()
  await expect(stage("Signed")).toBeInViewport({ ratio: 0.99 })
  await button("Scroll left").click()
  await button(/^Ava/).click()
  const details = board.getByRole("dialog", { name: "Ava Rodriguez" })
  await expect(details).toContainText("Northstar")
  await details.getByRole("button", { name: "Called", exact: true }).click()
  await expect(details).toBeHidden()
  await expect(button(/^Ava Rodriguez, Called/)).toBeFocused()
  await button("List view").click()
  await expect(stage("Called").getByRole("button").last()).toHaveAccessibleName(/^Ava/)
  await button("Board view").click()
  await expect(stage("To call").getByRole("button")).toHaveCount(2)
  await expect(stage("Called").getByRole("button")).toHaveCount(4)
})

test("disabled toolbar buttons, pressed toggles, and accordion triggers look disabled", async ({ page, bundle }) => {
  await open(page, bundle, "disabled")
  const dim = await token(page, disabledText)
  for (const name of ["Undo", "Redo", "Bold", "Item", "Locked"]) {
    await expect(page.getByRole("button", { name }), name).toHaveCSS("color", dim)
  }
  const redo = page.getByRole("button", { name: "Redo" })
  const fill = await redo.evaluate((node) => getComputedStyle(node).backgroundColor)
  expect(fill).toBe(await token(page, "--hui-color-background-neutral-primary"))
  await redo.hover()
  await page.waitForTimeout(400)
  await expect(redo).toHaveCSS("background-color", fill)
  await expect(page.locator('[data-slot="separator"]')).not.toHaveCSS(
    "background-color",
    await css(page, '[data-slot="toggle-group"]', "background-color")
  )
})

test("an avatar badge is not clipped", async ({ page, bundle }) => {
  await open(page, bundle, "avatar")
  expect(await css(page, '[data-slot="avatar"]', "overflow-x")).toBe("visible")
  expect(await css(page, '[data-slot="avatar-fallback"]', "border-top-left-radius")).not.toBe("0px")
})

test("vertical separators fill their row and keep a given height", async ({ page, bundle }) => {
  await open(page, bundle, "separators")
  const height = (id: string) =>
    page.locator(`#${id} [data-slot=separator]`).evaluate((node) => node.getBoundingClientRect().height)
  expect(await height("auto")).toBe(40)
  expect(await height("fixed")).toBe(20)
  expect(await height("block")).toBe(30)
  expect(await height("sized")).not.toBe(40)
  const group = page.locator('[data-slot="group"]')
  expect(await group.locator('[data-slot="separator"]').evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(
    await group.locator("button").first().evaluate((node) => getComputedStyle(node).backgroundColor)
  )
})

test("a table header can stick to the page", async ({ page, bundle }) => {
  await open(page, bundle, "table")
  await page.mouse.wheel(0, 600)
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
  expect((await page.locator("thead").boundingBox())!.y).toBe(0)
})

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true })
  test("a small button takes taps across its 44px target", async ({ page, bundle }) => {
    await open(page, bundle, "button")
    const box = (await page.getByRole("button", { name: "Tap" }).boundingBox())!
    expect(box.height).toBeLessThan(30)
    // Chrome moves a near miss onto the button, so check the hit area itself.
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.textContent,
      [box.x + box.width / 2, box.y - 6]
    )
    expect(hit).toBe("Tap")
    await page.touchscreen.tap(box.x + box.width / 2, box.y - 6)
    await expect(page.locator("output")).toHaveText("1")
  })
})

test("a disabled destructive context menu item is dimmed", async ({ page, bundle }) => {
  await open(page, bundle, "contextMenu")
  await page.getByText("Area").click({ button: "right" })
  const dim = await token(page, disabledText)
  await expect(page.getByRole("menuitem", { name: "Purge" })).toHaveCSS("color", dim)
  await expect(page.getByRole("menuitem", { name: "Rename" })).toHaveCSS("color", dim)
  await expect(page.getByRole("menuitem", { name: "Delete" })).not.toHaveCSS("color", dim)
})

test("a long dialog with a footer opens at the start", async ({ page, bundle }) => {
  await open(page, bundle, "dialog")
  await page.getByRole("button", { name: "Open" }).click()
  await expect(page.getByRole("button", { name: "Accept" })).toBeFocused()
  await page.waitForTimeout(400)
  const viewport = page.locator('[data-slot="dialog-scroll-viewport"]')
  expect(await viewport.evaluate((node) => node.scrollTop)).toBe(0)
  await viewport.evaluate((node) => (node.scrollTop = 300))
  await page.waitForTimeout(100)
  expect(await viewport.evaluate((node) => node.scrollTop)).toBe(300)
})

test("the page stays usable beside a non-modal drawer", async ({ page, bundle }) => {
  await open(page, bundle, "drawer")
  await page.getByRole("button", { name: "Open" }).click()
  await expect(page.getByRole("button", { name: "Inside" })).toBeVisible()
  await page.getByRole("button", { name: "Page 0" }).click({ timeout: 3000 })
  await expect(page.getByRole("button", { name: "Page 1" })).toBeVisible()
  await page.getByRole("button", { name: "Inside" }).click({ timeout: 3000 })
})

test("a number field group stays inside its field, and a numeric textarea keeps its padding", async ({ page, bundle }) => {
  await open(page, bundle, "sizes")
  expect((await page.locator('[data-slot="number-field-group"]').boundingBox())!.width).toBeLessThanOrEqual(120)
  for (const side of ["left", "top"]) {
    expect(await css(page, "[aria-label=numeric]", `padding-${side}`)).toBe(await css(page, "[aria-label=default]", `padding-${side}`))
  }
})

test("a read-only checkbox looks different from an editable one", async ({ page, bundle }) => {
  await open(page, bundle, "checkbox")
  await expect(page.getByRole("checkbox", { name: "Read-only" })).toHaveCSS(
    "background-color",
    await token(page, "--hui-color-background-neutral-secondary")
  )
})

test("standard toasts take a position, and gooey toasts can be dismissed", async ({ page, bundle }) => {
  await open(page, bundle, "toast")
  const region = (position: string) => page.locator(`[data-slot="toast-viewport"][data-position="${position}"]`)
  await page.getByRole("button", { name: "Corner" }).click()
  await page.getByRole("button", { name: "Plain" }).click()
  await page.getByRole("button", { name: "Update" }).click()
  await expect(region("top-left").getByText("Corner", { exact: true })).toBeVisible()
  await expect(region("bottom-right").getByText("Plain", { exact: true })).toBeVisible()
  await expect(region("top-center").getByText("Second", { exact: true })).toBeVisible()
  // Base UI names the close button only while its list is hovered or focused.
  await region("top-left").getByText("Corner", { exact: true }).hover()
  await region("top-left").getByRole("button", { name: "Dismiss notification" }).click()
  await expect(region("top-left")).toHaveCount(0)

  const goo = page.locator("[data-gooey-toast]")
  await page.getByRole("button", { name: "Goo" }).click()
  await expect(goo).toHaveCount(1)
  await goo.getByRole("button", { name: "Dismiss notification" }).focus()
  await page.keyboard.press("Escape")
  await expect(goo).toHaveCount(0)
  await page.getByRole("button", { name: "Goo" }).click()
  await goo.hover()
  await goo.getByRole("button", { name: "Dismiss notification" }).click()
  await expect(goo).toHaveCount(0)
})

test("built-in labels can be translated", async ({ page, bundle }) => {
  await open(page, bundle, "labels")
  await expect(page.getByText("Mehr")).toBeAttached()
  await expect(page.getByText("Bild 1 von 2")).toBeAttached()
  await expect(page.getByRole("group", { name: "1 von 2" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Zu Bild 2" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Weiter" })).toBeVisible()
  await expect(page.getByRole("slider", { name: "Farbfeld" })).toHaveAttribute("aria-valuetext", /^\d+ mal \d+$/)
  await expect(page.getByRole("slider", { name: "Farbton" })).toBeAttached()
  await expect(page.getByRole("slider", { name: "Deckkraft" })).toBeAttached()
  await expect(page.getByRole("button", { name: "Kopieren" })).toBeVisible()
})

test("a loading button keeps focus, ignores clicks, and does not submit twice", async ({ page, bundle }) => {
  await open(page, bundle, "loadingButton")
  const save = page.getByRole("button", { name: "Save" })
  await save.focus()
  await page.keyboard.press("Enter")
  await expect(save).toHaveAttribute("aria-busy", "true")
  await expect(save).toBeDisabled()
  await expect(save).toBeFocused()
  await expect(save.locator('[data-slot="spinner"]')).toBeVisible()
  await expect(save.locator(":scope > svg")).toBeHidden()
  await page.keyboard.press("Enter")
  await save.dispatchEvent("click")
  await expect(page.locator("output")).toHaveText("clicks 1, submits 1")
  const link = page.getByRole("link", { name: "Report" })
  await link.dispatchEvent("click")
  expect(new URL(page.url()).hash).toBe("")
  await page.getByRole("button", { name: "Finish" }).click()
  await expect(save).toBeEnabled()
  await save.click()
  await expect(page.locator("output")).toHaveText("clicks 2, submits 2")
})

test("a range spanning several days joins up, and a one-day range has no band", async ({ page, bundle }) => {
  await open(page, bundle, "ranges")
  const band = (name: string, attribute: string) =>
    css(page, `[data-case="${name}"] td[data-range-${attribute}]`, "background-image")
  expect(await band("week", "start")).toContain("gradient")
  expect(await band("week", "end")).toContain("gradient")
  await expect(page.locator('[data-case="week"] td[data-range-middle]')).toHaveCount(3)
  expect(await band("day", "start")).toBe("none")
})

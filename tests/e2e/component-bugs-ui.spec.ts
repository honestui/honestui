import path from "node:path"

import AxeBuilder from "@axe-core/playwright"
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

async function checkOpenAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withRules(["aria-command-name", "aria-hidden-focus", "aria-required-children", "scrollable-region-focusable"])
    .analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
}

test("an editable popup keeps the next field accessible without revealing author-hidden content", async ({ page, bundle }) => {
  await open(page, bundle, "autocompleteForm")
  await page.getByRole("combobox").fill("a")
  await expect(page.getByRole("listbox")).toBeVisible()
  await checkOpenAccessibility(page)
  await expect(page.locator("[data-author-hidden]")).toHaveAttribute("aria-hidden", "true")
  await page.keyboard.press("Tab")
  await expect(page.getByRole("button", { name: "Save trip" })).toBeFocused()
})

test("an open menubar exposes only menu items and supports a nested menu", async ({ page, bundle }) => {
  await open(page, bundle, "menubarDemo")
  const trigger = page.getByRole("menuitem", { name: "File" })
  await trigger.click()
  await expect(page.getByRole("menu")).toBeVisible()
  await checkOpenAccessibility(page)
  await page.getByRole("menuitem", { name: /Export as/ }).press("ArrowRight")
  await expect(page.getByRole("menuitem", { name: "PDF" })).toBeVisible()
  await checkOpenAccessibility(page)
  await page.keyboard.press("Escape")
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})

for (const [name, trigger, popup, last] of [
  ["menuScrollable", "Switch workspace", "menu", "Signal House"],
  ["selectGroups", "Framework", "listbox", "Rails"],
] as const) {
  test(`${name} exposes a keyboard path through its scrollable region`, async ({ page, bundle }) => {
    await page.setViewportSize({ width: 380, height: 310 })
    await open(page, bundle, name)
    await page.getByRole(popup === "menu" ? "button" : "combobox", { name: trigger }).click()
    await expect(page.getByRole(popup)).toBeVisible()
    await checkOpenAccessibility(page)
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("End")
    await expect(page.getByText(last, { exact: true })).toBeInViewport()
    if (popup === "listbox") {
      await page.keyboard.press("Enter")
      const field = page.getByRole("combobox", { name: trigger })
      await expect(field).toHaveText(last)
      await field.press("Enter")
      await expect(page.getByRole("option", { name: last })).toBeFocused()
      await checkOpenAccessibility(page)
    }
  })
}

test("an urgent toast and its dismiss action remain accessible before and after F6", async ({ page, bundle }) => {
  await open(page, bundle, "toastPersistent")
  await page.getByRole("button", { name: "Show backup error" }).click()
  await expect(page.getByRole("alertdialog")).toBeVisible()
  await checkOpenAccessibility(page)
  await page.keyboard.press("F6")
  await expect(page.locator('[data-slot="toast-viewport"]')).toBeFocused()
  await checkOpenAccessibility(page)
  await page.keyboard.press("Tab")
  await expect(page.getByRole("alertdialog")).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("alertdialog")).toHaveCount(0)
})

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
  test("a touch-opened select moves from the popup to search on a keyboard", async ({ page, bundle }) => {
    await open(page, bundle, "selectSearch")
    const trigger = page.locator('[data-slot="select-trigger"]')
    await trigger.tap()
    const popup = page.getByRole("dialog", { name: "Choose a time zone" })
    await expect(popup).toBeFocused()
    await page.keyboard.press("Shift+Tab")
    await expect(popup.getByRole("combobox")).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(popup.getByRole("combobox")).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(trigger).toBeFocused()
  })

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

test("autoplay stops on keyboard entry and only resumes on request", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await open(page, bundle, "slideshow")
  const control = page.locator('[data-slot="carousel-play-pause"]')
  await expect(control).toHaveAccessibleName("Pause slideshow")
  await page.keyboard.press("Tab")
  await expect(control).toBeFocused()
  await expect(control).toHaveAccessibleName("Play slideshow")
  await page.keyboard.press("Tab")
  await expect(page.locator('[data-slot="carousel-content"]')).toBeFocused()
  await page.keyboard.press("ArrowRight")
  await expect(page.getByRole("button", { name: "Go to slide 2" })).toHaveAttribute("aria-current", "true")
  await page.keyboard.press("Shift+Tab")
  await expect(control).toHaveAccessibleName("Play slideshow")
  await page.keyboard.press("Space")
  await expect(control).toHaveAccessibleName("Pause slideshow")
})

test("reduced motion starts the slideshow paused with distinct dot targets", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "slideshow")
  await expect(page.getByRole("button", { name: "Play slideshow" })).toBeEnabled()
  const dots = page.locator('[data-slot="carousel-dot"]')
  await expect(dots).toHaveCount(3)
  const boxes = await dots.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()))
  boxes.forEach(({ width, height, left }, i) => {
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(24)
    if (i) expect(left).toBeGreaterThanOrEqual(boxes[i - 1].right)
  })
  await dots.last().click()
  await expect(dots.last()).toHaveAttribute("aria-current", "true")
  await page.getByRole("button", { name: "Play slideshow" }).click()
  await expect(dots.first()).toHaveAttribute("aria-current", "true")
})

test("pagination uses its panel width and keeps the current page in view", async ({ page, bundle }) => {
  await open(page, bundle, "pagination")
  const nav = page.getByRole("navigation")
  await expect(nav.getByText("Next")).toBeVisible()
  for (const width of [490, 370, 320, 224]) {
    await nav.evaluate((node, w) => { node.style.width = w + "px" }, width)
    await expect(nav.getByText("Next")).toBeHidden()
    await nav.getByRole("link", { name: "Go to next page" }).click()
    await expect(nav.locator('[aria-current="page"]')).toBeVisible()
    const tops = await nav.locator("a:visible").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top))
    expect(new Set(tops).size).toBe(1)
  }
})

test("the switch thumb stays inset at both ends, including forced colors and RTL", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "switches")
  const switches = page.getByRole("switch")
  await expect(switches).toHaveCount(3)
  for (const dir of ["ltr", "rtl"]) {
    await page.locator("html").evaluate((node, dir) => { node.setAttribute("dir", dir) }, dir)
    for (const forcedColors of ["none", "active"] as const) {
      await page.emulateMedia({ forcedColors })
      for (const checked of [false, true]) {
        for (const control of await switches.all()) {
          await expect(control).toBeChecked({ checked })
          const inset = await control.evaluate((node, right) => {
            const rail = node.getBoundingClientRect()
            const thumb = node.querySelector('[data-slot="switch-thumb"]')!.getBoundingClientRect()
            return right ? rail.right - thumb.right : thumb.left - rail.left
          }, checked === (dir === "ltr"))
          expect(inset).toBeCloseTo(2)
          await control.click()
        }
      }
    }
  }
})

test("loading spinners take up exactly the space of the icon at every size", async ({ page, bundle }) => {
  await open(page, bundle, "buttonSizes")
  const spinners = page.locator('[data-slot="spinner"]')
  await expect(spinners).toHaveCount(10)
  const dimensions = await spinners.evaluateAll((nodes) => nodes.map((spinner) => {
    const busy = spinner.closest("button")!
    const ready = busy.previousElementSibling!
    const width = (node: Element) => node.getBoundingClientRect().width
    return [width(spinner) - width(ready.querySelector("svg")!), width(busy) - width(ready)]
  }))
  for (const difference of dimensions) expect(difference).toEqual([0, 0])
})

test("removing filters and resetting them keeps keyboard focus in the list", async ({ page, bundle }) => {
  await open(page, bundle, "removable")
  const buttons = page.getByRole("button", { name: /^Remove / })
  await buttons.nth(1).press("Enter")
  await expect(buttons.last()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(buttons.first()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Reset" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(buttons.first()).toBeFocused()
})

for (const component of ["dialog", "sheet"]) {
  test(`${component} leaves room for keyboard focus under stacked actions`, async ({ page, bundle }) => {
    await page.setViewportSize({ width: 480, height: 245 })
    await open(page, bundle, component + "Demo")
    await page.getByRole("button").first().click()
    const popup = page.getByRole("dialog")
    await expect(popup).toBeVisible()
    await expect(popup.locator(`[data-slot="${component}-footer"]`)).toHaveAttribute("data-unpinned")
    const fields = popup.getByRole("textbox")
    await expect(fields).toHaveCount(2)
    for (const field of await fields.all()) {
      await field.focus()
      await expect.poll(() => field.evaluate((input, slot) => {
        const box = input.getBoundingClientRect()
        const part = (name: string) => document.querySelector(`[data-slot="${slot}-${name}"]`)!.getBoundingClientRect()
        const top = Math.max(part("header").bottom, part("scroll-viewport").top)
        // The released footer follows the field in document flow and cannot cover it.
        const bottom = part("scroll-viewport").bottom
        return Math.min(box.top - top, bottom - box.bottom)
      }, component)).toBeGreaterThanOrEqual(1)
    }
    await page.setViewportSize({ width: 800, height: 640 })
    await expect(popup.locator(`[data-slot="${component}-footer"]`)).toHaveCSS("position", "sticky")
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
  })
}

test("the project card keeps its small header action aligned and reviews the current values", async ({ page, bundle }) => {
  await page.setViewportSize({ width: 304, height: 610 })
  await open(page, bundle, "projectCard")
  const help = page.getByRole("button", { name: "About project settings" })
  const title = page.getByText("Create project")
  await expect(help).toBeVisible()
  expect(Math.abs((await title.boundingBox())!.y - (await help.boundingBox())!.y)).toBeLessThan(8)
  await help.click()
  await expect(page.getByText("Project settings", { exact: true })).toBeVisible()
  await page.keyboard.press("Escape")
  await page.getByRole("textbox").fill("Store")
  await page.getByRole("button", { name: "Review project" }).click()
  await expect(page.getByRole("status")).toHaveText("Ready to create Store with Next.js.")
  await page.getByRole("combobox").click()
  await page.getByRole("option", { name: "Vite" }).click()
  await expect(page.getByRole("status")).toBeEmpty()
  await page.getByRole("button", { name: "Review project" }).click()
  await expect(page.getByRole("status")).toHaveText("Ready to create Store with Vite.")
})

test("dismissible notices move focus to the remaining action and can be restored", async ({ page, bundle }) => {
  await open(page, bundle, "dismissible")
  await page.getByRole("button", { name: "Dismiss export notice" }).press("Enter")
  await expect(page.getByRole("button", { name: "Dismiss archive notice" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("button", { name: "Restore alerts" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("alert")).toHaveCount(2)
  await expect(page.getByRole("button", { name: "Dismiss export notice" })).toBeFocused()
})

test("Shift+F10 opens a named searchable context menu and returns focus after selection", async ({ page, bundle }) => {
  await open(page, bundle, "contextSearch")
  const trigger = page.locator('[data-slot="context-menu-trigger"]')
  await trigger.press("Shift+F10")
  const popup = page.getByRole("dialog", { name: "Search document commands" })
  const input = popup.getByRole("combobox")
  await expect(popup).not.toHaveAttribute("aria-orientation")
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Tab")
  await expect(input).toBeFocused()
  await page.keyboard.press("Shift+Tab")
  await expect(input).toBeFocused()
  await page.keyboard.type("export")
  await expect(popup.getByRole("option")).toHaveText(["Download"])
  await input.press("Enter")
  await expect(page.getByText("Download selected")).toBeVisible()
  await expect(trigger).toBeFocused()
})

test("a standalone text popover can be revisited from its trigger", async ({ page, bundle }) => {
  await open(page, bundle, "usageSummary")
  const trigger = page.getByRole("button", { name: "Workspace usage" })
  await trigger.press("Enter")
  const popup = page.getByRole("dialog", { name: "Northstar" })
  await expect(popup).toBeFocused()
  await expect(popup).toHaveCSS("outline-style", "solid")
  await page.keyboard.press("Shift+Tab")
  await expect(trigger).toBeFocused()
  await page.keyboard.press("Tab")
  await expect(popup).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})

test("a scroll fade leaves the keyboard focus outline and forced colors unmasked", async ({ page, bundle }) => {
  await open(page, bundle, "fadedRegion")
  const viewport = page.locator('[data-slot="scroll-area-viewport"]')
  await expect(viewport).toHaveAttribute("data-has-overflow-y", "")
  await expect(viewport).not.toHaveCSS("mask-image", "none")
  await page.keyboard.press("Tab")
  await expect(viewport).toBeFocused()
  await expect(viewport).toHaveCSS("mask-image", "none")
  await expect(viewport).toHaveCSS("outline-style", "solid")
  await viewport.press("End")
  await expect.poll(() => viewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
  await viewport.blur()
  await page.emulateMedia({ forcedColors: "active" })
  await expect(viewport).toHaveCSS("mask-image", "none")
})

test("a dropdown switch is visible on highlighted and plain rows in forced colors", async ({ page, bundle }) => {
  await page.emulateMedia({ forcedColors: "active" })
  await open(page, bundle, "dropdown")
  const trigger = page.getByRole("button", { name: "Settings" })
  await trigger.press("ArrowDown")
  const item = page.getByRole("menuitemcheckbox")
  const track = item.locator('[data-slot="menu-switch"]')
  const thumb = track.locator("span")
  await expect(item).toBeFocused()
  await expect(track).toHaveCSS("border-width", "1px")
  await expect(thumb).toHaveCSS("background-color", await item.evaluate((node) => getComputedStyle(node).color))
  await item.press("Space")
  await expect(item).toBeChecked()
  await page.keyboard.press("End")
  await expect(page.getByRole("menuitem")).toBeFocused()
  await expect(thumb).toHaveCSS("background-color", await item.evaluate((node) => getComputedStyle(node).color))
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
})

test("F6 shows focus around the front notification in every position", async ({ page, bundle }) => {
  await page.setViewportSize({ width: 390, height: 680 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "toastPositions")
  for (const position of ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]) {
    const button = page.getByRole("button", { name: position })
    await button.press("Enter")
    const viewport = page.locator(`[data-slot="toast-viewport"][data-position="${position}"]`)
    await expect(viewport.getByText("Backup failed")).toBeVisible()
    await page.keyboard.press("F6")
    await expect(viewport).toBeFocused()
    await expect(viewport).toHaveCSS("outline-width", "2px")
    const toast = viewport.getByRole("alertdialog", { name: "Backup failed" })
    await expect(toast).toBeInViewport({ ratio: 1 })
    await expect.poll(async () => {
      const frame = (await viewport.boundingBox())!
      const front = (await toast.boundingBox())!
      return Math.max(Math.abs(frame.y - front.y), Math.abs(frame.height - front.height))
    }).toBeLessThan(1)
    await page.keyboard.press("Tab")
    await expect(toast).toBeFocused()
    await expect(toast).toHaveCSS("outline-width", "2px")
    await page.keyboard.press("Escape")
    await expect(toast).toBeHidden()
    await expect(button).toBeFocused()
  }
})

test("notifications release keyboard focus when F6 started without a focused control", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "toastAction")
  await page.getByRole("button", { name: "Notify" }).evaluate((button: HTMLButtonElement) => button.click())
  const viewport = page.locator('[data-slot="toast-viewport"]')
  await expect(viewport.getByText("Access request approved")).toBeVisible()
  await expect(page.locator("body")).toBeFocused()
  for (const enterToast of [false, true]) {
    await page.keyboard.press("F6")
    await expect(viewport).toBeFocused()
    if (enterToast) {
      await page.keyboard.press("Tab")
      await expect(viewport.getByRole("dialog")).toBeFocused()
    }
    await page.keyboard.press("Shift+Tab")
    await expect(page.locator("body")).toBeFocused()
  }
})

test("narrow notifications keep the title, action and close button readable", async ({ page, bundle }) => {
  await page.setViewportSize({ width: 280, height: 560 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "toastAction")
  await page.getByRole("button", { name: "Notify" }).click()
  const title = page.locator('[data-slot="toast-title"]')
  const action = page.locator('[data-slot="toast-action"]')
  const close = page.locator('[data-slot="toast-close"]')
  await expect(title).toBeInViewport({ ratio: 1 })
  await expect(action).toBeInViewport({ ratio: 1 })
  await expect(close).toBeInViewport({ ratio: 1 })
  expect((await title.boundingBox())!.width).toBeGreaterThan(110)
  expect(await action.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
  await expect(action).toHaveText("Open organization settings")
  await close.click()
  await expect(title).toBeHidden()
})

test.describe("animated notifications", () => {
  test.use({ hasTouch: true })

  test("long titles wrap, close stays available and Escape returns focus", async ({ page, bundle }) => {
    await page.setViewportSize({ width: 260, height: 560 })
    await page.emulateMedia({ reducedMotion: "reduce" })
    await open(page, bundle, "toastGooey")
    const trigger = page.getByRole("button", { name: "Notify" })
    await trigger.press("Enter")
    const card = page.locator("[data-gooey-toast]")
    const title = card.locator("[data-gooey-title]")
    const close = card.getByRole("button", { name: "Dismiss notification" })
    await expect(close).toHaveCSS("opacity", "1")
    await expect(close).toBeInViewport({ ratio: 1 })
    await expect(title).toBeInViewport({ ratio: 1 })
    await expect.poll(() => title.evaluate(node => node.clientHeight)).toBeGreaterThan(24)
    await close.focus()
    await page.keyboard.press("Tab")
    const action = card.getByRole("button", { name: "Open organization settings" })
    await expect(action).toBeFocused()
    await expect(card).toHaveAttribute("data-expanded", "true")
    for (const child of [title, action, card.locator("[data-gooey-description]")]) {
      await expect(child).toBeInViewport({ ratio: 1 })
      expect(await child.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true)
    }
    await page.keyboard.press("Escape")
    await expect(card).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await trigger.tap()
    await close.tap()
    await expect(card).toHaveCount(0)
  })
})

test("manual tab focus and the active indicator stay clear of the scroll fades", async ({ page, bundle }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, bundle, "longTabs")
  const list = page.getByRole("tablist").first()
  const tabs = list.getByRole("tab")
  const selected = list.getByRole("tab", { selected: true })
  await expect(list).toHaveAttribute("data-overflowing", "")
  await selected.focus()
  for (const key of ["ArrowRight", "ArrowRight", "Home", "Home", "End"]) {
    await page.keyboard.press(key)
    await expect(selected).toHaveText("Permissions")
    await expect.poll(() => list.evaluate((el) => {
      const box = el.getBoundingClientRect()
      const tab = el.querySelector('[role="tab"]:focus')?.getBoundingClientRect()
      const style = getComputedStyle(el)
      return tab && tab.left >= box.left + parseFloat(style.getPropertyValue("--tabs-fade-left")) - 1
        && tab.right <= box.right - parseFloat(style.getPropertyValue("--tabs-fade-right")) + 1
    })).toBe(true)
  }
  await expect(tabs.last()).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(selected).toHaveText("Settings")
  await selected.blur()
  // Simulate a label changing size after fonts have loaded.
  await tabs.first().evaluate((tab) => { (tab as HTMLElement).style.letterSpacing = "25px" })
  await expect.poll(() => list.evaluate((list) => {
    const active = list.querySelector("[data-active]")!.getBoundingClientRect()
    const marker = list.querySelector('[data-slot="tab-indicator"]')!.getBoundingClientRect()
    const row = list.getBoundingClientRect()
    return active.left >= row.left && active.right <= row.right && Math.abs(active.left - marker.left) < 1
  })).toBe(true)
})

test("a restored collapsed sidebar has a working button and remembers subsequent changes", async ({ page, bundle }) => {
  const key = "hui-resizable:resizable-collapsible-example"
  await page.addInitScript((name) => localStorage.setItem(name, "[0,100]"), key)
  await open(page, bundle, "sidebar")
  const handle = page.getByRole("separator")
  await expect(handle).toHaveAttribute("aria-valuenow", "0")
  await page.getByRole("button", { name: "Show channels" }).click()
  await expect(handle).toHaveAttribute("aria-valuenow", "28")
  await handle.press("ArrowRight")
  await expect(handle).toHaveAttribute("aria-valuenow", "33")
  await handle.press("Enter")
  await expect(handle).toHaveAttribute("aria-valuenow", "0")
  await handle.press("Enter")
  await expect(handle).toHaveAttribute("aria-valuenow", "33")
  await handle.dblclick()
  await expect(handle).toHaveAttribute("aria-valuenow", "28")
})

test.describe("stacked controls on touch screens", () => {
  test.use({ hasTouch: true })

  test("each step has its own target and the formatted value fits", async ({ page, bundle }) => {
    await open(page, bundle, "steppers")
    const up = page.getByRole("button", { name: "Wider" })
    const down = page.getByRole("button", { name: "Narrower" })
    const [a, b] = await Promise.all([up.boundingBox(), down.boundingBox()])
    expect(Math.min(a!.height, b!.height)).toBeGreaterThanOrEqual(24)
    expect(a!.y + a!.height).toBeLessThanOrEqual(b!.y)
    await up.tap()
    await expect(page.getByLabel("Width", { exact: true })).toHaveValue("1290")
    await down.tap()
    await expect(page.getByLabel("Width", { exact: true })).toHaveValue("1280")
    await page.getByLabel("Opacity", { exact: true }).press("End")
    await expect(page.getByLabel("Opacity", { exact: true })).toHaveValue("100%")
    for (const input of await page.locator('[data-slot="number-field-input"]').all()) {
      expect(await input.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    }
  })
})

test("vertical range labels sit beside both handles and follow the midpoint", async ({ page, bundle }) => {
  await open(page, bundle, "verticalRanges")
  const ranges = page.locator('[data-slot="slider"]')
  await expect(ranges).toHaveCount(2)
  for (const range of await ranges.all()) {
    const value = range.locator('[data-slot="slider-thumb-label"]')
    await expect(value).toHaveText("50 – 68")
    const aligned = () => range.evaluate(root => {
      const bubble = root.querySelector('[data-slot="slider-thumb-label"]')!.getBoundingClientRect()
      const [low, high] = Array.from(root.querySelectorAll('[data-slot="slider-thumb-visual"]'),
        node => node.getBoundingClientRect())
      const beside = getComputedStyle(root).direction === "rtl" ? bubble.left > low.right : bubble.right < low.left
      return beside && Math.abs((bubble.top + bubble.bottom) / 2 - (low.bottom + high.top) / 2) < 1
    })
    await expect.poll(aligned).toBe(true)
    await range.getByRole("slider", { name: "End" }).press("End")
    await expect(value).toHaveText("50 – 100")
    await expect.poll(aligned).toBe(true)
  }
})

test("slider labels stay inside the track at both ends in RTL", async ({ page, bundle }) => {
  await open(page, bundle, "sliderEdges")
  const single = page.getByRole("slider", { name: "Discount" })
  const ticks = page.locator('[data-slot="slider-mark-label"]')
  const labels = page.locator('[data-slot="slider-thumb-label"]')
  await expect(ticks).toHaveText(["Minimum", "Maximum"])
  await expect(labels).toHaveText(["40%", "49 – 51"])
  for (const key of ["Home", "End"]) {
    await single.press(key)
    await expect(labels.first()).toHaveText(key === "Home" ? "0%" : "75%")
    for (const label of await ticks.or(labels).all()) {
      expect(await label.evaluate(el => {
        const box = el.getBoundingClientRect()
        const track = el.closest('[data-slot="slider-track"]')!.getBoundingClientRect()
        return box.left >= track.left - 1 && box.right <= track.right + 1
      })).toBe(true)
    }
  }
})

test("measurements keep the fill and accessible range in sync", async ({ page, bundle }) => {
  await open(page, bundle, "measurementBounds")
  const reading = page.getByRole("progressbar", { name: "Reading" })
  await expect(reading).toHaveAttribute("aria-valuenow", "0")
  await expect(reading).toHaveAttribute("aria-valuetext", "100%")
  await expect(reading).toHaveAttribute("data-complete")
  const pending = page.getByRole("progressbar", { name: "Pending" })
  await expect(pending).not.toHaveAttribute("aria-valuenow")
  await expect(pending).toHaveAttribute("data-indeterminate")
  const fraction = page.getByRole("meter", { name: "Fraction" })
  await expect(fraction).toHaveAttribute("aria-valuetext", "50%")
  await expect(fraction).toHaveCSS("--hui-meter-percentage", "50")
  await expect(fraction.locator('[data-slot="meter-track"]')).toHaveCSS("mask-image", /gradient/)
  const missing = page.getByRole("meter", { name: "Missing" })
  await expect(missing).toHaveAttribute("aria-valuenow", "0")
  await expect(missing).toHaveCSS("--hui-meter-percentage", "0")
  await expect(missing).not.toHaveAttribute("data-segments")
})

test("a color edited on the gradient keeps its opacity and hue at the edges", async ({ page, bundle }) => {
  await open(page, bundle, "colorEditor")
  const area = page.getByRole("slider", { name: /Color area/ })
  const hue = page.getByRole("slider", { name: /hue/ })
  const field = page.getByRole("textbox", { name: "Color value" })
  await area.click()
  await expect(field).toHaveValue("#80404080")
  await area.click({ button: "right", position: { x: 10, y: 20 } })
  await expect(field).toHaveValue("#80404080")
  await hue.press("End")
  await expect(hue).toHaveAttribute("aria-valuenow", "360")
  await expect(field).toHaveValue("#80404080")
  await area.press("Home")
  await hue.press("ArrowLeft")
  await expect(hue).toHaveAttribute("aria-valuenow", "359")
  await area.press("ArrowRight")
  await expect(field).toHaveValue(/^#[0-9A-F]{6}80$/)
  await field.fill("#invalid")
  await expect(page.getByRole("button", { name: "Copy color" })).toBeDisabled()
  await field.press("Escape")
  await expect(field).not.toHaveAttribute("aria-invalid")
})

test("forced colors preserve the palette, gradients and selected swatch", async ({ page, bundle }) => {
  await page.emulateMedia({ forcedColors: "active" })
  await open(page, bundle, "colorEditor")
  const blue = page.getByRole("button", { name: "Ocean" })
  await expect(blue).toHaveCSS("background-color", "rgb(0, 144, 255)")
  for (const slot of ["color-picker-area", "color-picker-slider-track", "color-picker-alpha-gradient"]) {
    await expect(page.locator(`[data-slot="${slot}"]`).first()).toHaveCSS("background-image", /gradient/)
  }
  await blue.press("Space")
  await expect(blue).toHaveAttribute("aria-pressed", "true")
  await expect(blue).toHaveCSS("outline-style", "solid")
  await expect(page.getByRole("textbox")).toHaveValue("#0090FF")
})

test("a color copy uses the visible draft and offers a fallback when denied", async ({ page, bundle }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: {
      async writeText(value: string) {
        if (value !== "#336699") throw new Error("Permission denied")
        document.body.dataset.copied = value
      },
    } })
  })
  await open(page, bundle, "colorEditor")
  const input = page.getByRole("textbox")
  const copy = page.locator('[data-slot="color-picker-copy"]')
  await input.fill("#336699")
  await copy.click()
  await expect(copy).toHaveAccessibleName("Color copied")
  await expect(page.locator("body")).toHaveAttribute("data-copied", "#336699")
  await input.fill("#EEEEEE")
  await expect(copy).toHaveAccessibleName("Copy color")
  await copy.click()
  await expect(copy).toHaveAccessibleName(/Copy failed/)
  await expect(input).toBeFocused()
  expect(await input.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd])).toEqual([0, 7])
})

test("a canceled screen pick leaves the color untouched and a new one preserves alpha", async ({ page, bundle }) => {
  await page.addInitScript(() => {
    let attempts = 0
    Object.defineProperty(window, "EyeDropper", {
      value: class {
        async open() {
          if (++attempts === 1) throw new DOMException("Canceled", "AbortError")
          return { sRGBHex: "#0090ff" }
        }
      },
    })
  })
  await open(page, bundle, "colorEditor")
  const button = page.getByRole("button", { name: "Pick a color from the screen" })
  await button.click()
  await expect(page.getByRole("textbox")).toHaveValue("#FF000080")
  await button.click()
  await expect(page.getByRole("textbox")).toHaveValue("#0090FF80")
})

test("range calendars wrap to their container and date arrows follow reading direction", async ({ page, bundle }) => {
  await open(page, bundle, "calendars")
  const months = page.locator("#range table")
  await expect(months).toHaveCount(2)
  const offsets = () => months.evaluateAll((tables) => tables.map((table) => table.getBoundingClientRect().top))
  const [first, second] = await offsets()
  expect(second).toBeGreaterThan(first)
  const days = page.locator("#range [data-day] button")
  const minWidth = await days.evaluateAll((buttons) => Math.min(...buttons.map((day) => day.getBoundingClientRect().width)))
  expect(minWidth).toBeGreaterThanOrEqual(24)
  await page.locator("#range").evaluate((node) => { node.style.width = "640px" })
  const [left, right] = await offsets()
  expect(left).toBe(right)
  const day = (number: string) => page.locator(`#events [data-day="2026-06-${number}"] button`)
  await day("09").press("ArrowRight")
  await expect(day("08")).toBeFocused()
  await page.keyboard.press("ArrowLeft")
  await expect(day("09")).toBeFocused()
  await page.keyboard.press("Space")
  await expect(day("09")).toHaveAccessibleName(/time off/)
  await expect(day("09").locator("..")).toHaveAttribute("data-selected", "true")
  expect(await day("09").evaluate((node) => {
    const style = getComputedStyle(node)
    return style.outlineStyle !== "none" && style.backgroundColor !== style.outlineColor
  })).toBe(true)
})

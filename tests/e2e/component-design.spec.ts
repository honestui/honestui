import { expect, test, type Page } from "@playwright/test"

test.use({ viewport: { width: 360, height: 820 }, contextOptions: { reducedMotion: "reduce" } })

async function demo(page: Page, name: string) {
  await page.goto(`/docs/components/${name}`)
  const preview = page.locator(
    `[data-component-preview="${name}-demo"] [data-slot="preview"]`,
  )
  await preview.scrollIntoViewIfNeeded()
  return preview
}

test("release actions stay together and announce the current state", async ({
  page,
}) => {
  const preview = await demo(page, "button")
  const tops = await preview
    .getByRole("button")
    .evaluateAll((buttons) =>
      buttons.map((button) => Math.round(button.getBoundingClientRect().top)),
    )
  expect(new Set(tops).size).toBe(1)
  for (const [name, result] of [
    ["Save draft", "Draft saved"],
    ["Publish", "Published"],
    ["Cancel", "Unpublished changes"],
  ]) {
    await preview.getByRole("button", { name }).click()
    await expect(preview.getByRole("status")).toHaveText(result)
  }
})

test("a selected framework keeps both its visual mark and accessible name", async ({
  page,
}) => {
  const preview = await demo(page, "select")
  const trigger = preview.locator('[data-slot="select-trigger"]')
  await expect(trigger).toContainText("Next.js")
  await trigger.click()
  await page.getByRole("option", { name: "Vite", exact: true }).click()
  await expect(trigger).toContainText("Vite")
  await expect(trigger.locator('[data-slot="select-value-icon"]')).toBeVisible()
  await expect(trigger).toBeFocused()
})

test("invalid fields keep their error state on focus and in system colors", async ({ page }) => {
  const preview = await demo(page, "input")
  const input = preview.getByRole("textbox", { name: "Email address" })
  const surface = preview.locator('[data-slot="input-control"]')
  const appearance = () => surface.evaluate(element => {
    const style = getComputedStyle(element)
    const { width, height } = element.getBoundingClientRect()
    return { edge: style.borderTopColor, fill: style.backgroundColor, shadow: style.boxShadow, width, height }
  })
  await expect(input).toBeVisible()
  const idle = await appearance()
  await input.fill("ada@")
  const focused = await appearance()
  expect(focused.edge).not.toBe(idle.edge)
  expect(focused.shadow).toContain("inset")
  await input.blur()
  await expect(input).toHaveAttribute("aria-invalid", "true")
  await expect(input).toHaveAccessibleDescription("Use the format name@example.com.")
  const error = await appearance()
  expect(error.fill).not.toBe(idle.fill)
  await input.focus()
  const editing = await appearance()
  expect(editing.fill).toBe(error.fill)
  expect(editing.edge).not.toBe(focused.edge)
  expect(editing.shadow).not.toBe(focused.shadow)
  expect([editing.width, editing.height]).toEqual([idle.width, idle.height])
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" })
  await expect(surface).toHaveCSS("border-top-style", "dashed")
  await input.fill("ada@example.com")
  await expect(input).toHaveAttribute("aria-invalid", "false")
  await expect(surface).toHaveCSS("border-top-style", "solid")
})

test("keyboard changes to a preference survive tab switches", async ({
  page,
}) => {
  const preview = await demo(page, "tabs")
  const notifications = preview.getByRole("tab", { name: "Notifications" })
  await notifications.click()
  const toggle = preview.getByRole("switch")
  await expect(toggle).toBeChecked()
  await toggle.press("Space")
  await preview.getByRole("tab", { name: "Billing" }).click()
  await expect(preview.getByRole("tabpanel")).toContainText("$36")
  await notifications.click()
  await expect(toggle).not.toBeChecked()
})

test("the tab indicator follows keyboard selection without moving the labels", async ({ page }) => {
  const preview = await demo(page, "tabs")
  const list = preview.getByRole("tablist")
  const tabs = list.getByRole("tab")
  await expect(tabs).toHaveCount(3)
  await page.evaluate(() => document.fonts.ready)
  const geometry = () => tabs.evaluateAll(elements => elements.map(tab => {
    const { x, width } = tab.getBoundingClientRect()
    return [x, width]
  }))
  const initial = await geometry()
  await tabs.first().focus()
  for (const index of [1, 2, 0]) {
    await page.keyboard.press("ArrowRight")
    await expect(tabs.nth(index)).toBeFocused()
    await expect(tabs.nth(index)).toHaveAttribute("aria-selected", "false")
    await page.keyboard.press("Enter")
    await expect(tabs.nth(index)).toHaveAttribute("aria-selected", "true")
    await expect.poll(() => list.evaluate(element => {
      const active = element.querySelector('[aria-selected="true"]')!.getBoundingClientRect()
      const marker = element.querySelector('[data-slot="tab-indicator"]')!.getBoundingClientRect()
      return Math.max(Math.abs(active.x - marker.x), Math.abs(active.y - marker.y),
        Math.abs(active.width - marker.width), Math.abs(active.height - marker.height))
    })).toBeLessThan(1)
    expect(await geometry()).toEqual(initial)
  }
})

for (const framework of ["React", "HTML"]) {
  async function examplePreview(page: Page, guide: string, name: string) {
    await page.goto(`/docs/components/${guide}`)
    const article = page.locator("article[data-docs-framework]")
    if (framework === "HTML" && await article.getAttribute("data-docs-framework") !== "html") {
      await page.getByRole("button", { name: /^Documentation framework:/ }).click()
      await page.getByRole("menuitemradio", { name: "HTML", exact: true }).click()
    }
    await expect(article).toHaveAttribute("data-docs-framework", framework.toLowerCase())
    const preview = article.locator(`[data-component-preview="${name}"] [data-slot="preview"]`)
    await preview.scrollIntoViewIfNeeded()
    return preview
  }

  test(`${framework} busy actions keep focus, position, label and fill`, async ({ page }) => {
    await page.setViewportSize({ width: 1040, height: 820 })
    for (const [guide, example, action, open, value] of [
      ["button", "button-async-action", "Save changes"],
      ["dialog", "dialog-form-submit", "Send invite", "Invite member", "ada@example.com"],
      ["alert-dialog", "alert-dialog-async", "Remove Dana", "Remove Dana from the workspace"],
      ["form", "form-server-error", "Reserve username", null, "ada"],
    ] as const) {
      const preview = await examplePreview(page, guide, example)
      if (open) await preview.getByRole("button", { name: open, exact: true }).click()
      const scope = open ? page.getByRole(guide === "dialog" ? "dialog" : "alertdialog") : preview
      if (value) await scope.getByRole("textbox").fill(value)
      const button = scope.getByRole("button", { name: action, exact: true })
      await page.mouse.move(0, 0)
      await button.focus()
      await page.evaluate(() => document.fonts.ready)
      const appearance = () => button.evaluate(element => {
        const { x, width } = element.getBoundingClientRect()
        const label = Array.from(element.childNodes).find(node =>
          node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
        const range = document.createRange()
        range.selectNodeContents(label!)
        const icons = Array.from(element.querySelectorAll("svg")).filter(icon => icon.getBoundingClientRect().width)
        return { x, width, text: range.getBoundingClientRect().x, icons: icons.length, fill: getComputedStyle(element).backgroundColor }
      })
      const idle = await appearance()
      expect(idle.icons, action).toBe(1)
      await button.press("Enter")
      await expect(button).toHaveAttribute("aria-busy", "true")
      await expect(button).toBeFocused()
      await expect(button).toBeDisabled()
      await expect(button.locator('[data-slot="spinner"], .hui-spinner')).toBeVisible()
      expect(await appearance(), action).toEqual(idle)
    }
  })

  test(`${framework} Enter keeps focus in the field and a late error belongs only to the submitted value`, async ({ page }) => {
    const invite = await examplePreview(page, "dialog", "dialog-form-submit")
    await invite.getByRole("button", { name: "Invite member" }).click()
    const dialog = page.getByRole("dialog", { name: "Invite member" })
    const email = dialog.getByRole("textbox")
    await email.fill("ada@example.com")
    await email.press("Enter")
    await expect(dialog.getByRole("button", { name: "Send invite" })).toHaveAttribute("aria-busy", "true")
    await expect(email).toBeFocused()
    await expect(email).toHaveJSProperty("readOnly", true)
    await expect(invite.getByRole("status")).toHaveText("Invitation sent to ada@example.com.")

    const form = await examplePreview(page, "form", "form-server-error")
    const username = form.getByRole("textbox", { name: "Username" })
    const reserve = form.getByRole("button", { name: "Reserve username" })
    await username.fill("admin")
    await username.press("Enter")
    await expect(reserve).toBeDisabled()
    await expect(username).toBeFocused()
    await username.fill("ada")
    await expect(reserve).toBeEnabled()
    await expect(form.getByText(/already taken/)).toBeHidden()
    await expect(username).not.toHaveAttribute("aria-invalid", "true")
    await username.press("Enter")
    await expect(form.getByText("Reserved ada.")).toBeVisible()
  })

  test(`${framework} tabs realign the highlight and arrow keys when reading direction changes`, async ({ page }) => {
    const preview = await examplePreview(page, "tabs", "tabs-scrollable")
    const list = preview.getByRole("tablist").first()
    const selected = list.getByRole("tab", { selected: true })
    const aligned = () => list.evaluate(row => {
      const selected = row.querySelector('[aria-selected="true"]')!.getBoundingClientRect()
      const marker = row.querySelector('[data-slot="tab-indicator"], .hui-tab-indicator')!.getBoundingClientRect()
      const bounds = row.getBoundingClientRect()
      return Math.abs(selected.x - marker.x) < 1 && Math.abs(selected.width - marker.width) < 1 &&
        selected.left >= bounds.left - 1 && selected.right <= bounds.right + 1
    })
    await expect(selected).toHaveText("Permissions")
    await expect.poll(aligned).toBe(true)
    await preview.evaluate(node => node.setAttribute("dir", "rtl"))
    await expect.poll(aligned).toBe(true)
    await selected.press("ArrowLeft")
    const billing = list.getByRole("tab", { name: "Billing" })
    await expect(billing).toBeFocused()
    await expect(selected).toHaveText("Permissions")
    await billing.press("Enter")
    await expect(selected).toHaveText("Billing")
    await expect(list.locator('[data-slot="tab-indicator"], .hui-tab-indicator'))
      .toHaveAttribute("data-activation-direction", "left")
    await preview.evaluate(node => node.setAttribute("dir", "ltr"))
    await expect.poll(aligned).toBe(true)
    await expect(billing).toBeFocused()
    await billing.press("ArrowRight")
    await expect(list.getByRole("tab", { name: "Settings" })).toBeFocused()
  })
}

test("a reduced-motion spinner still labels its status", async ({ page }) => {
  const preview = await demo(page, "spinner")
  const status = preview.getByRole("status")
  await expect(status).toHaveText("Loading recent activity")
  await expect(status.locator("svg")).toHaveCSS("animation-name", "none")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect(status.locator("svg")).toHaveCSS("animation-name", "spin")
})

test("the native time picker follows the panel theme even when the system theme differs", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/docs/product/schedule-builder")
  const preview = page.locator('[data-component-preview="schedule-builder-demo"] [data-slot="preview"]')
  await preview.scrollIntoViewIfNeeded()
  const time = preview.locator('input[type="time"]')
  await expect(time).toBeVisible()
  for (const theme of ["dark", "light"]) {
    await preview.evaluate((node, value) => node.setAttribute("data-theme", value), theme)
    await expect(time).toHaveCSS("color-scheme", theme)
  }
})

test.describe("narrow touch controls", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 820 } })

  test("only one tab panel contributes to layout during a switch", async ({ page }) => {
    const preview = await demo(page, "tabs")
    const tabs = preview.locator('[data-slot="tabs"]')
    await expect(tabs.getByRole("tab", { name: "Profile" })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    // Sample the handoff as well as the settled panels. A single extra frame
    // with both panels in flow is enough to move the controls below the tabs.
    const measurements = await tabs.evaluateHandle(root => {
      const height = () => root.getBoundingClientRect().height
      const heights = new Set([height()])
      const observer = new MutationObserver(() => heights.add(height()))
      observer.observe(root, { childList: true, subtree: true, attributeFilter: ["inert", "hidden"] })
      return { observer, heights }
    })
    for (const name of ["Notifications", "Billing", "Profile"]) {
      await tabs.getByRole("tab", { name }).tap()
      await expect(tabs.getByRole("tabpanel", { name })).toBeVisible()
    }
    const heights = await measurements.evaluate(({ observer, heights }) => {
      observer.disconnect()
      return [...heights]
    })
    await measurements.dispose()
    expect(heights).toHaveLength(1)
  })

  test("the walkthrough keeps all eight steps in one row and the last step is tappable", async ({ page }) => {
    await page.goto("/docs/components/carousel")
    const preview = page.locator('[data-component-preview="carousel-dots"] [data-slot="preview"]')
    await preview.scrollIntoViewIfNeeded()
    const dots = preview.locator('[data-slot="carousel-dot"]')
    await expect(dots).toHaveCount(8)
    const positions = await dots.evaluateAll(items => items.map(item => {
      const { top, width } = item.getBoundingClientRect()
      return { top, width }
    }))
    expect(positions.every(item => item.top === positions[0].top && item.width >= 24)).toBe(true)
    await dots.last().tap()
    await expect(dots.last()).toHaveAttribute("aria-current", "true")
    await expect(preview.locator('[data-slot="carousel-next"]')).toBeDisabled()
  })

  test("a breadcrumb menu has room for its label and chevron", async ({ page }) => {
    await page.goto("/docs/components/breadcrumb")
    const preview = page.locator('[data-component-preview="breadcrumb-sibling-menu"] [data-slot="preview"]')
    await preview.scrollIntoViewIfNeeded()
    const trigger = preview.getByRole("button", { name: "Components" })
    await expect(trigger).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await trigger.evaluate(button => button.scrollWidth - button.clientWidth)).toBeLessThanOrEqual(1)
    await trigger.tap()
    await expect(page.getByRole("menuitem", { name: "Charts" })).toBeVisible()
  })

  test("the guests input owns both edges between its steppers", async ({ page }) => {
    const preview = await demo(page, "number-field")
    const input = preview.locator('[data-slot="number-field-input"]')
    await input.scrollIntoViewIfNeeded()
    expect(await input.evaluate(field => {
      const { left, right, y, height } = field.getBoundingClientRect()
      return [left + 2, right - 2].every(x => document.elementFromPoint(x, y + height / 2) === field)
    })).toBe(true)
    await preview.locator('[data-slot="number-field-increment"]').tap()
    await expect(input).toHaveValue("3")
    await expect(preview.locator("output")).toHaveText("$144")
  })

  for (const [component, example, action] of [
    ["combobox", "combobox-with-clear", "Clear assignee"],
    ["autocomplete", "autocomplete-with-trigger-clear", "Show options"],
    ["color-picker", "color-picker-demo", "Copy color"],
  ]) {
    test(`${component} leaves the last character tappable beside ${action}`, async ({ page }) => {
      await page.goto(`/docs/components/${component}`)
      const preview = page.locator(`[data-component-preview="${example}"] [data-slot="preview"]`)
      await preview.scrollIntoViewIfNeeded()
      const input = preview.locator(`input[data-slot="${component}-input"]`)
      await expect(preview.getByRole("button", { name: action })).toBeVisible()
      for (const dir of ["ltr", "rtl"]) {
        await preview.evaluate((node, direction) => node.setAttribute("dir", direction), dir)
        await input.scrollIntoViewIfNeeded()
        const atTextEnd = await input.evaluate(field => {
          const style = getComputedStyle(field)
          const { left, right, y, height } = field.getBoundingClientRect()
          const inset = parseFloat(style.paddingInlineEnd) + 1
          const x = style.direction === "rtl" ? left + inset : right - inset
          return document.elementFromPoint(x, y + height / 2) === field
        })
        expect(atTextEnd, dir).toBe(true)
      }
    })
  }

  test("slider endpoints, keys and taps follow an inherited direction change", async ({ page }) => {
    await page.goto("/docs/product/overflow-toolbar")
    const preview = page.locator('[data-component-preview="overflow-toolbar-priorities"] [data-slot="preview"]')
    await preview.scrollIntoViewIfNeeded()
    const slider = preview.getByRole("slider")
    const track = preview.locator('[data-slot="slider-track"]')
    await expect(slider).toHaveValue("640")
    const atEdge = (side: "left" | "right") => track.evaluate((node, edge) => {
      const thumb = node.querySelector('[data-slot="slider-thumb-visual"]')!.getBoundingClientRect()
      return Math.abs(thumb[edge] - node.getBoundingClientRect()[edge]) < 1
    }, side)
    for (const dir of ["rtl", "ltr"]) {
      const rtl = dir === "rtl"
      await preview.evaluate((node, direction) => node.setAttribute("dir", direction), dir)
      await slider.press("End")
      await expect.poll(() => atEdge(rtl ? "left" : "right")).toBe(true)
      await slider.press("Home")
      await expect.poll(() => atEdge(rtl ? "right" : "left")).toBe(true)
      await slider.press(rtl ? "ArrowLeft" : "ArrowRight")
      await expect(slider).toHaveValue("170")
      const { width, height } = (await track.boundingBox())!
      await track.tap({ position: { x: width * (rtl ? 0.25 : 0.75), y: height / 2 } })
      expect(Number(await slider.inputValue())).toBeGreaterThan(500)
    }
  })

  test("wide filter values wrap with their remove buttons", async ({ page }) => {
    await page.goto("/docs/product/filter-bar")
    const preview = page.locator('[data-component-preview="filter-bar-types"] [data-slot="preview"]')
    await preview.scrollIntoViewIfNeeded()
    const filters = preview.getByRole("list", { name: "Active filters" })
    await expect(filters.getByRole("listitem")).toHaveCount(4)
    const bar = preview.locator('[data-slot="filter-bar-root"]')
    await bar.evaluate(async (node) => {
      node.style.fontFamily = "var(--hui-font-mono)"
      await document.fonts.ready
    })
    const fits = await bar.evaluate((node) => {
      const bounds = node.getBoundingClientRect()
      return [...node.querySelectorAll('[data-slot="filter-bar-chip"]')].map((chip) => {
        const box = chip.getBoundingClientRect()
        const value = chip.querySelector('[data-slot="filter-bar-chip-value"]')!
        return box.left >= bounds.left - 1 && box.right <= bounds.right + 1 &&
          value.scrollWidth <= value.clientWidth + 1
      })
    })
    expect(fits).toEqual([true, true, true, true])
    await filters.getByRole("button", { name: "Remove Renews filter" }).tap()
    await expect(filters.getByRole("listitem")).toHaveCount(3)
    await expect(filters).not.toContainText("Renews")
  })

  test("all seven weekdays fit and have independent targets", async ({ page }) => {
    await page.goto("/docs/product/schedule-builder")
    const preview = page.locator('[data-component-preview="schedule-builder-demo"] [data-slot="preview"]')
    await preview.scrollIntoViewIfNeeded()
    const days = preview.locator('[data-slot="toggle"]')
    await expect(days).toHaveCount(7)
    const positions = await days.evaluateAll(buttons => buttons.map(button => {
      const { left, right, width, height, top } = button.getBoundingClientRect()
      return { left, right, width, height, top }
    }))
    for (const [index, day] of positions.entries()) {
      expect(day.width).toBeGreaterThanOrEqual(24)
      expect(day.height).toBeGreaterThanOrEqual(44)
      expect(day.top).toBe(positions[0].top)
      if (index) expect(day.left).toBeGreaterThanOrEqual(positions[index - 1].right)
    }
    await days.nth(5).tap()
    await expect(days.nth(5)).toHaveAttribute("aria-pressed", "true")
    await expect(days.nth(6)).toHaveAttribute("aria-pressed", "false")
  })
})

for (const component of ["data-grid", "data-table"]) {
  test(`${component} pagination keeps its controls together as the footer wraps`, async ({ page }) => {
    await page.goto(`/docs/product/${component}`)
    const preview = page.locator(`[data-component-preview="${component}-demo"] [data-slot="preview"]`)
    await preview.scrollIntoViewIfNeeded()
    const pages = preview.locator('[data-slot="pagination"]')
    const pageTwo = pages.getByRole("button", { name: "Go to page 2" })
    await expect(pageTwo).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [1280, 360]) {
      await page.setViewportSize({ width, height: 900 })
      await expect.poll(() => pages.evaluate(nav => {
        const bounds = nav.getBoundingClientRect()
        const links = Array.from(nav.querySelectorAll("button"), button => button.getBoundingClientRect())
        return links.length >= 4 && links.every(rect =>
          rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
          Math.abs(rect.top - links[0].top) < 1)
      })).toBe(true)
    }
    await pageTwo.click()
    await expect(pageTwo).toHaveAttribute("aria-current", "page")
  })
}

for (const dir of ["ltr", "rtl"]) {
  test(`switch thumb stays inside the track in ${dir}`, async ({ page }) => {
    const preview = await demo(page, "switch")
    await preview.evaluate(
      (element, direction) => element.setAttribute("dir", direction),
      dir,
    )
    const toggle = preview.getByRole("switch")
    const inset = () =>
      toggle.evaluate((track) => {
        const bounds = track.getBoundingClientRect()
        const thumb = track
          .querySelector('[data-slot="switch-thumb"]')!
          .getBoundingClientRect()
        return [thumb.left - bounds.left, bounds.right - thumb.right]
      })
    await expect(toggle).toBeChecked()
    // Layout can update before the thumb reaches the new logical end.
    const checked = dir === "ltr" ? [16, 2] : [2, 16]
    await expect.poll(inset).toEqual(checked)
    await toggle.press("Space")
    await expect(toggle).not.toBeChecked()
    await expect.poll(inset).toEqual([...checked].reverse())
  })
}

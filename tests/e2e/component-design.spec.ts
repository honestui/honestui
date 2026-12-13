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

import assert from "node:assert/strict"
import { test } from "node:test"
import { open } from "./harness.mjs"

test("tabs: roles, selection, and arrow keys", async () => {
  const { page, errors } = await open("reference.html")
  const tabs = page.locator("#tabs")
  await assert.doesNotReject(tabs.locator('[role="tablist"]').waitFor())
  assert.equal(await tabs.locator('[role="tab"][aria-selected="true"]').textContent(), "Account")
  assert.equal(await tabs.locator('[role="tabpanel"]:not([hidden])').textContent(), "Change your name and email address.")
  assert.equal(await tabs.locator(".hui-tab-indicator").count(), 1)

  const password = tabs.getByRole("tab", { name: "Password" })
  await password.evaluate(tab => {
    tab.style.flex = "none"
    tab.style.width = "113.375px"
  })
  await password.click()
  assert.equal(await tabs.locator("hui-tabs").getAttribute("value"), "password")
  assert.equal(await tabs.locator('[role="tabpanel"]:not([hidden])').textContent(), "Choose a new password.")
  assert.equal(
    await tabs.locator(".hui-tab-indicator").evaluate(indicator => indicator.style.getPropertyValue("--active-tab-width")),
    "113.375px"
  )

  // Arrow keys move focus past the disabled tab and wrap; Enter selects.
  await page.keyboard.press("ArrowRight")
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Team")
  assert.equal(await tabs.locator("hui-tabs").getAttribute("value"), "password")
  await page.keyboard.press("Enter")
  assert.equal(await tabs.locator("hui-tabs").getAttribute("value"), "team")
  await page.keyboard.press("ArrowRight")
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Account")

  // Only the selected tab is in the Tab order.
  assert.deepEqual(
    await tabs.locator('[role="tab"]').evaluateAll((items) => items.map((item) => item.tabIndex)),
    [-1, -1, -1, 0]
  )
  // Tab from Account skips the selected Team tab. Returning enters on Team.
  await page.keyboard.press("Tab")
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("role")), "tabpanel")
  await page.keyboard.press("Shift+Tab")
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Team")
  const width = await tabs.locator(".hui-tab-indicator").evaluate((element) => element.getBoundingClientRect().width)
  assert.ok(width > 10, `the indicator covers the selected tab (width ${width})`)
  assert.deepEqual(errors, [])
  await page.close()
})

test("dialog: opens modally, traps focus, closes on Escape and returns focus", async () => {
  const { page, errors } = await open("reference.html")
  const trigger = page.getByRole("button", { name: "Delete project" })
  await trigger.click()
  const dialog = page.getByRole("dialog")
  await dialog.waitFor()
  assert.equal(await page.locator("#dialog hui-dialog").getAttribute("open"), "")
  assert.equal(await page.getByRole("dialog", { name: "Delete project" }).count(), 1)
  await page.locator(".hui-dialog-popup").waitFor({ state: "visible" })
  assert.equal(await page.locator("dialog.hui-layer").evaluate((layer) => layer.matches(":modal")), true)
  // The built close button is there and labelled.
  assert.equal(await page.locator(".hui-dialog-dismiss").textContent(), "Close")

  // Focus stays inside while tabbing.
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press("Tab")
    // Focus may pass through the browser's own controls, never the page behind.
    assert.equal(
      await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest("dialog.hui-layer"))),
      true
    )
  }
  await page.keyboard.press("Escape")
  await page.waitForFunction(() => !document.querySelector("#dialog hui-dialog").hasAttribute("open"))
  await page.waitForFunction(() => !document.querySelector("dialog.hui-layer").open)
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Delete project")

  // Cancel closes too, and a press on the backdrop.
  await trigger.click()
  await page.getByRole("button", { name: "Cancel" }).click()
  await page.waitForFunction(() => !document.querySelector("dialog.hui-layer").open)
  await trigger.click()
  await dialog.waitFor()
  await page.mouse.click(5, 5)
  await page.waitForFunction(() => !document.querySelector("dialog.hui-layer").open)
  assert.deepEqual(errors, [])
  await page.close()
})

test("popover: opens beside the trigger and closes on outside press", async () => {
  const { page, errors } = await open("reference.html")
  const trigger = page.getByRole("button", { name: "Share" })
  await trigger.click()
  const popup = page.locator(".hui-popover-content")
  await popup.waitFor({ state: "visible" })
  assert.equal(await trigger.getAttribute("aria-expanded"), "true")
  assert.equal(await popup.getAttribute("data-side"), "bottom")
  const [triggerBox, popupBox] = await Promise.all([trigger.boundingBox(), popup.boundingBox()])
  assert.ok(popupBox.y >= triggerBox.y + triggerBox.height, "the popup sits below the trigger")
  assert.ok(Math.abs(popupBox.x + popupBox.width / 2 - (triggerBox.x + triggerBox.width / 2)) < 2, "and is centered on it")
  await page.waitForFunction(() => document.activeElement.textContent === "Done")

  await page.mouse.click(900, 700)
  await popup.waitFor({ state: "hidden" })
  assert.equal(await trigger.getAttribute("aria-expanded"), "false")

  await trigger.click()
  await popup.waitFor({ state: "visible" })
  await page.keyboard.press("Escape")
  await popup.waitFor({ state: "hidden" })
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Share")
  assert.deepEqual(errors, [])
  await page.close()
})

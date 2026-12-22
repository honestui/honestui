import assert from "node:assert/strict"
import { test } from "node:test"
import { open } from "./harness.mjs"

const formData = page => page.locator("form").evaluate(form => Object.fromEntries(new FormData(form)))

test("native controls and listboxes submit and reset through the same form", async () => {
  const { page, errors } = await open("components.html")
  assert.deepEqual(await formData(page), {
    notifications: "email", theme: "light", fruit: "apple", city: "", quantity: "2",
    volume: "40", code: "", accent: "#2463eb", date: "2025-01-20",
  })
  await page.getByRole("checkbox", { name: "Email notifications" }).press("Space")
  await page.getByRole("switch", { name: "Compact layout" }).press("Space")
  await page.getByRole("radio", { name: "Light" }).press("ArrowRight")
  const fruit = page.getByRole("combobox", { name: "Fruit" })
  await fruit.press("ArrowDown")
  await page.getByRole("option", { name: "Pear" }).waitFor()
  await fruit.press("ArrowDown")
  await fruit.press("Enter")
  assert.match(await fruit.textContent(), /Pear/)
  const city = page.getByRole("combobox", { name: "City" })
  await city.fill("chi")
  await page.getByRole("option", { name: "Chicago" }).waitFor()
  await city.press("Enter")
  await page.getByRole("button", { name: "Increase" }).click()
  await page.getByRole("slider").press("ArrowRight")
  await page.getByRole("textbox", { name: "Digit 1 of 4" }).fill("1234")
  await page.locator('[data-day="2025-01-20"] button').press("ArrowRight")
  await page.locator('[data-day="2025-01-21"] button').press("Enter")
  assert.deepEqual(await formData(page), {
    compact: "on", theme: "dark", fruit: "pear", city: "chicago", quantity: "3",
    volume: "41", code: "1234", accent: "#2463eb", date: "2025-01-21",
  })
  await page.getByRole("button", { name: "Reset" }).click()
  assert.deepEqual(await formData(page), {
    notifications: "email", theme: "light", fruit: "apple", city: "", quantity: "2",
    volume: "40", code: "", accent: "#2463eb", date: "2025-01-20",
  })
  assert.deepEqual(errors, [])
  await page.close()
})

test("a masked OTP replaces all digits and submits through its named field", async () => {
  const { page, errors } = await open("components.html")
  await page.locator("form").evaluate(form => {
    form.insertAdjacentHTML("beforeend", `
      <hui-field name="loginCode">
        <label class="hui-field-label">Sign-in code</label>
        <hui-otp-field mask value="135790"></hui-otp-field>
      </hui-field>
    `)
  })
  assert.equal((await formData(page)).loginCode, "135790")
  await page.getByLabel("Sign-in code", { exact: true }).fill("246810")
  assert.equal((await formData(page)).loginCode, "246810")
  assert.deepEqual(errors, [])
  await page.close()
})

test("menus, tooltip, and modal confirmation support keyboard and focus", async () => {
  const { page, errors } = await open("components.html")
  const menu = page.getByRole("button", { name: "Actions" })
  await menu.press("ArrowDown")
  await page.waitForFunction(() => document.activeElement.textContent === "Duplicate")
  await page.keyboard.press("ArrowDown")
  const star = page.getByRole("menuitemcheckbox", { name: "Star project" })
  assert.equal(await star.evaluate(node => document.activeElement === node), true)
  await page.keyboard.press("Space")
  assert.equal(await star.getAttribute("aria-checked"), "true")
  await page.keyboard.press("Escape")
  await page.getByRole("menu").waitFor({ state: "hidden" })
  assert.equal(await menu.evaluate(node => document.activeElement === node), true)
  await page.getByRole("button", { name: "Publishing" }).focus()
  const tooltip = page.getByRole("tooltip")
  await tooltip.waitFor()
  await page.keyboard.press("Escape")
  await tooltip.waitFor({ state: "hidden" })
  await page.getByRole("button", { name: "Archive project" }).click()
  const modal = page.getByRole("alertdialog", { name: "Archive this project?" })
  await modal.waitFor()
  await page.mouse.click(5, 5)
  assert.equal(await modal.isVisible(), true)
  await page.getByRole("button", { name: "Keep project" }).click()
  await modal.waitFor({ state: "hidden" })
  assert.deepEqual(errors, [])
  await page.close()
})

test("disclosure, measurement, layout, and icons upgrade existing HTML", async () => {
  const { page, errors } = await open("components.html")
  const toggle = page.getByRole("button", { name: "Project details" })
  await toggle.click()
  assert.equal(await toggle.getAttribute("aria-expanded"), "true")
  await page.getByText("Access is limited to the team").waitFor()
  const collapsible = page.getByRole("button", { name: "More details" })
  await collapsible.click()
  assert.equal(await collapsible.getAttribute("aria-expanded"), "true")
  await page.getByText("Updates are available each Friday").waitFor()
  assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuenow"), "64")
  assert.equal(await page.getByRole("meter").getAttribute("aria-valuenow"), "40")
  const handle = page.getByRole("separator", { name: "Resize panels" })
  await handle.press("ArrowRight")
  assert.equal(await handle.getAttribute("aria-valuenow"), "31")
  await page.getByRole("img", { name: "Search" }).locator("svg").waitFor()
  await page.evaluate(async () => {
    const { toast } = await import("../../dist/elements.js")
    toast.success("Project updated", { duration: 0 })
  })
  await page.getByText("Project updated").waitFor()
  await page.getByRole("button", { name: "Dismiss notification" }).click()
  await page.getByText("Project updated").waitFor({ state: "detached" })
  assert.deepEqual(errors, [])
  await page.close()
})

test("a field names, labels, and disables the control its element builds", async () => {
  const { page, errors } = await open("components.html")
  await page.locator("form").evaluate(form => {
    form.insertAdjacentHTML("beforeend", `
      <hui-field name="level" id="level"><label class="hui-field-label">Level</label><hui-slider value="30"></hui-slider></hui-field>
      <hui-field name="alerts"><label class="hui-field-label"><hui-switch checked></hui-switch>Alerts</label></hui-field>
      <hui-checkbox id="terms" name="terms"></hui-checkbox><label for="terms">Accept terms</label>
    `)
  })
  await page.getByRole("slider", { name: "Level" }).press("ArrowRight")
  await page.getByRole("switch", { name: "Alerts" }).waitFor()
  await page.getByText("Accept terms").click()
  const data = await formData(page)
  assert.deepEqual([data.level, data.alerts, data.terms], ["31", "on", "on"])
  await page.locator("#level").evaluate(field => field.setAttribute("disabled", ""))
  assert.equal(await page.getByRole("slider", { name: "Level" }).isDisabled(), true)
  await page.locator("#level").evaluate(field => field.removeAttribute("disabled"))
  assert.equal(await page.getByRole("slider", { name: "Level" }).isDisabled(), false)
  assert.deepEqual(errors, [])
  await page.close()
})

test("a radio group reports one change and enables only what it disabled", async () => {
  const { page, errors } = await open("components.html")
  await page.locator("main").evaluate(main => {
    main.insertAdjacentHTML("beforeend", `
      <hui-radio-group id="plan" aria-label="Plan" value="free" disabled>
        <label><hui-radio value="free"></hui-radio>Free</label>
        <label><hui-radio value="pro"></hui-radio>Pro</label>
        <label><hui-radio value="max" disabled></hui-radio>Max</label>
      </hui-radio-group>
    `)
  })
  const plan = page.locator("#plan")
  await plan.evaluate(group => {
    group.removeAttribute("disabled")
    window.changes = []
    group.addEventListener("change", event => { if (event.target === group) window.changes.push(event.detail) })
  })
  await plan.getByText("Pro").click()
  assert.deepEqual(await page.evaluate(() => window.changes), [{ value: "pro" }])
  assert.equal(await plan.getByRole("radio", { name: "Max" }).isDisabled(), true)
  assert.deepEqual(errors, [])
  await page.close()
})

test("a rotating carousel stops for keyboard focus, resumes on request and stops at the end", async () => {
  const { page, errors } = await open("components.html", { reducedMotion: "no-preference" })
  await page.evaluate(() => {
    document.body.innerHTML = `
      <hui-carousel class="hui-carousel" aria-label="Projects" autoplay="60000" style="display:block;width:280px">
        <button class="hui-carousel-play-pause"></button>
        <div class="hui-carousel-content">
          <div class="hui-carousel-item">First</div>
          <div class="hui-carousel-item">Second</div>
        </div>
        <div class="hui-carousel-dots"></div>
      </hui-carousel>
      <button>Outside</button>`
  })
  await page.mouse.move(600, 300)
  const control = page.locator(".hui-carousel-play-pause")
  const status = page.locator(".hui-carousel-status")
  await page.locator('.hui-carousel-status[aria-live="off"]').waitFor({ state: "attached" })
  assert.equal(await control.getAttribute("aria-label"), "Pause slideshow")
  await page.keyboard.press("Tab")
  assert.equal(await control.evaluate(node => node === document.activeElement), true)
  assert.equal(await control.getAttribute("aria-label"), "Play slideshow")
  await page.getByText("Outside").focus()
  assert.equal(await status.getAttribute("aria-live"), "polite")
  await page.locator("hui-carousel").evaluate(node => node.setAttribute("autoplay", "100"))
  await control.press("Space")
  await page.waitForFunction(() => document.querySelector("hui-carousel").index === 1)
  await page.getByRole("button", { name: "Play slideshow" }).waitFor()
  assert.equal(await status.textContent(), "Slide 2 of 2")
  await page.locator("hui-carousel").evaluate(node => node.removeAttribute("autoplay"))
  assert.equal(await control.isDisabled(), true)
  assert.deepEqual(errors, [])
  await page.close()
})

import assert from "node:assert/strict"
import { test } from "node:test"
import { open } from "./harness.mjs"

async function render(html, options) {
  const { page, errors } = await open("components.html", options)
  await page.evaluate((markup) => {
    document.body.innerHTML = markup
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }, html)
  return { page, errors }
}

test("tapping the end of a value edits it without clearing the selection", async () => {
  const { page, errors } = await render(`
    <hui-combobox value="sfo" aria-label="City">
      <div class="hui-combobox-item" data-value="sfo">San Francisco, California</div>
    </hui-combobox>`, { hasTouch: true, viewport: { width: 320, height: 720 } })
  const input = page.getByRole("combobox", { name: "City" })
  const clear = page.getByRole("button", { name: "Clear selection" })
  await clear.waitFor()
  assert.equal(await input.inputValue(), "San Francisco, California")
  const position = await input.evaluate(node => ({
    x: node.clientWidth - parseFloat(getComputedStyle(node).paddingInlineEnd) - 1,
    y: node.clientHeight / 2,
  }))
  await input.tap({ position })
  assert.equal(await input.evaluate(node => node === document.activeElement), true)
  assert.equal(await input.inputValue(), "San Francisco, California")
  await clear.tap()
  assert.equal(await input.inputValue(), "")
  assert.deepEqual(errors, [])
  await page.close()
})

test("typeahead and selected values use the option text without its leading icon", async () => {
  const { page, errors } = await render(`
    <hui-select class="hui-select" value="north">
      <div class="hui-select-item" data-value="north">
        <span class="hui-select-item-icon" aria-hidden="true">1</span>
        <span class="hui-select-item-text">North</span>
      </div>
      <div class="hui-select-item" data-value="south">
        <span class="hui-select-item-icon" aria-hidden="true">2</span>
        <span class="hui-select-item-text">South</span>
      </div>
    </hui-select>`)
  const trigger = page.getByRole("combobox")
  const label = () => trigger.evaluate(node => {
    const clone = node.cloneNode(true)
    clone.querySelectorAll('[aria-hidden="true"]').forEach(icon => icon.remove())
    return clone.textContent.trim()
  })
  assert.equal(await label(), "North")
  await trigger.press("s")
  assert.equal(await label(), "South")
  assert.equal(await page.locator("hui-select").evaluate(select => select.value), "south")
  assert.deepEqual(errors, [])
  await page.close()
})

test("searchable selects keep the query separate from the submitted choice", async () => {
  const { page, errors } = await render(`
    <form>
      <hui-field class="hui-field">
        <label class="hui-field-label">Destination</label>
        <hui-select class="hui-select" autocomplete name="city">
          <select><option value="cdg">Paris</option><option value="lhr">London</option></select>
        </hui-select>
      </hui-field>
    </form>`)
  const trigger = page.getByRole("combobox", { name: "Destination" })
  const search = page.getByRole("dialog").getByRole("combobox", { name: "Filter options" })
  const value = () => page.locator("form").evaluate(form => new FormData(form).get("city"))
  await trigger.press("Space")
  await page.waitForFunction(() => document.activeElement.matches(".hui-select-search"))
  await search.fill("zz")
  await page.getByText("No options found.").waitFor()
  assert.equal(await search.getAttribute("aria-activedescendant"), null)
  await search.press("Enter")
  assert.equal(await value(), "cdg")
  await search.fill("LHR")
  assert.equal(await page.getByRole("option").count(), 1)
  assert.equal(await page.getByRole("option").innerText(), "London")
  await search.press("Enter")
  await page.waitForFunction(() => document.activeElement.matches(".hui-select-trigger"))
  assert.equal(await value(), "lhr")
  await trigger.press("Space")
  assert.equal(await search.inputValue(), "")
  assert.equal(await page.getByRole("option").count(), 2)
  await search.press("Escape")
  await page.locator("hui-select").evaluate(select => select.removeAttribute("autocomplete"))
  await page.locator(".hui-select-search").waitFor({ state: "detached" })
  await trigger.press("Space")
  await page.getByRole("listbox").waitFor()
  assert.equal(await page.getByRole("dialog").count(), 0)
  assert.equal(await value(), "lhr")
  assert.deepEqual(errors, [])
  await page.close()
})

test("Tab skips closing search popups and reopening restores their controls", async () => {
  const { page, errors } = await render(`
    <input id="before">
    <hui-select autocomplete>
      <div class="hui-select-item" data-value="north">North</div>
    </hui-select>
    <input id="middle">
    <hui-combobox>
      <button class="hui-combobox-trigger">Choose project</button>
      <div class="hui-combobox-popup">
        <input class="hui-combobox-input" aria-label="Project">
        <div class="hui-combobox-item" data-value="website">Website</div>
      </div>
    </hui-combobox>
    <input id="after">`)
  for (const [part, before, after] of [["select", "before", "middle"], ["combobox", "middle", "after"]]) {
    const trigger = page.locator(`.hui-${part}-trigger`)
    const search = page.locator(`hui-${part} input:visible`)
    await trigger.press("Enter")
    await search.waitFor()
    assert.equal(await search.evaluate(node => node === document.activeElement), true)
    await page.keyboard.press("Tab")
    assert.equal(await page.evaluate(() => document.activeElement.id), after)
    await trigger.press("Enter")
    await search.waitFor()
    assert.equal(await search.evaluate(node => node === document.activeElement), true)
    await page.keyboard.press("Shift+Tab")
    assert.equal(await page.evaluate(() => document.activeElement.id), before)
  }
  assert.deepEqual(errors, [])
  await page.close()
})

test("menu link and switch items keep their menu roles", async () => {
  const { page, errors } = await render(`
    <hui-menu class="hui-menu">
      <button class="hui-button hui-menu-trigger" type="button">Options</button>
      <div class="hui-menu-popup">
        <a class="hui-menu-link-item" href="#billing">Billing</a>
        <button class="hui-menu-checkbox-item" type="button" data-variant="switch">
          Live preview <span class="hui-menu-switch"><span class="hui-menu-switch-thumb"></span></span>
        </button>
      </div>
    </hui-menu>`)
  await page.getByRole("button", { name: "Options" }).press("ArrowDown")
  await page.waitForFunction(() => document.activeElement.textContent === "Billing")
  await page.keyboard.press("ArrowDown")
  const preview = page.getByRole("menuitemcheckbox", { name: "Live preview" })
  await page.keyboard.press("Space")
  assert.equal(await preview.getAttribute("aria-checked"), "true")
  assert.equal(await preview.isVisible(), true)
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("Enter")
  assert.equal(await page.evaluate(() => location.hash), "#billing")
  await page.getByRole("menu").waitFor({ state: "hidden" })
  assert.deepEqual(errors, [])
  await page.close()
})

test("a pointer-opened menu accepts keyboard input on directly focused rows", async () => {
  const { page, errors } = await render(`
    <hui-menu class="hui-menu">
      <button class="hui-button hui-menu-trigger" type="button">View options</button>
      <div class="hui-menu-popup">
        <div class="hui-menu-checkbox-item" data-checked>Show sidebar</div>
        <div class="hui-menu-checkbox-item">Line numbers</div>
      </div>
    </hui-menu>`)
  await page.getByRole("button", { name: "View options" }).click()
  const sidebar = page.getByRole("menuitemcheckbox", { name: "Show sidebar" })
  const numbers = page.getByRole("menuitemcheckbox", { name: "Line numbers" })
  await page.waitForFunction(() => document.activeElement.getAttribute("role") === "menu")
  await sidebar.focus()
  assert.equal(await sidebar.getAttribute("data-highlighted"), "")
  await page.keyboard.press("Space")
  assert.equal(await sidebar.getAttribute("aria-checked"), "false")
  await numbers.hover()
  await page.mouse.move(0, 0)
  await page.keyboard.press("Enter")
  assert.equal(await sidebar.getAttribute("aria-checked"), "true")
  assert.equal(await numbers.getAttribute("aria-checked"), "false")
  await numbers.focus()
  await page.keyboard.press("Space")
  assert.equal(await numbers.getAttribute("aria-checked"), "true")
  assert.deepEqual(errors, [])
  await page.close()
})

test("context menu settings toggle and keep their labels aligned", async () => {
  const item = (part, name, checked = "") => `
    <button class="hui-context-menu-${part}" type="button" ${checked}>
      <span class="hui-context-menu-item-indicator" data-menu-check><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span>
      <span>${name}</span>
    </button>`
  const { page, errors } = await render(`
    <hui-context-menu class="hui-context-menu">
      <div class="hui-context-menu-trigger" tabindex="0" style="height: 200px">Canvas</div>
      <div class="hui-context-menu-content">
        ${item("checkbox-item", "Rulers", "data-checked")}
        ${item("checkbox-item", "Pixel grid")}
        <div class="hui-context-menu-radio-group">
          ${item("radio-item", "Fit", "data-checked")}${item("radio-item", "Full size")}
        </div>
      </div>
    </hui-context-menu>`)
  await page.getByText("Canvas").click({ button: "right" })
  const grid = page.getByRole("menuitemcheckbox", { name: "Pixel grid" })
  await grid.waitFor()
  const starts = await page.locator("button > span:last-child").evaluateAll((labels) => labels.map((label) => label.getBoundingClientRect().left))
  assert.equal(new Set(starts).size, 1)
  await grid.click()
  await page.getByRole("menuitemradio", { name: "Full size" }).click()
  assert.equal(await grid.getAttribute("aria-checked"), "true")
  assert.equal(await page.getByRole("menuitemradio", { name: "Fit" }).getAttribute("aria-checked"), "false")
  assert.deepEqual(errors, [])
  await page.close()
})

test("stacked buttons step a number field and stop at its limits", async () => {
  const { page, errors } = await render(`
    <hui-number-field class="hui-number-field" value="8" max="10" step="2">
      <div class="hui-number-field-group">
        <input class="hui-number-field-input" type="number" aria-label="Seats">
        <div class="hui-number-field-steppers"></div>
      </div>
    </hui-number-field>`)
  const input = page.getByRole("spinbutton", { name: "Seats" })
  await page.getByRole("button", { name: "Increase" }).click()
  assert.equal(await input.inputValue(), "10")
  assert.equal(await page.getByRole("button", { name: "Increase" }).isDisabled(), true)
  await page.getByRole("button", { name: "Decrease" }).click()
  assert.equal(await input.inputValue(), "8")
  assert.equal(await page.getByRole("button").count(), 2)
  assert.deepEqual(errors, [])
  await page.close()
})

test("formatted values follow the displayed units and submit the underlying number", async () => {
  const { page, errors } = await render(`
    <form>
      <hui-number-field name="discount" locale="de-DE" value="0.25" step="0.05" format-style="percent"></hui-number-field>
      <hui-number-field name="price" locale="de-DE" value="0" format-style="currency" format-currency="EUR"></hui-number-field>
    </form>`)
  const [discount, price] = await page.getByRole("spinbutton").all()
  const submitted = () => page.locator("form").evaluate(form => Object.fromEntries(new FormData(form)))
  for (const text of ["20", "20 %", "20%"]) {
    await discount.fill(text)
    await discount.press("Tab")
    assert.equal((await submitted()).discount, "0.2")
    assert.equal(await discount.getAttribute("aria-valuetext"), await discount.inputValue())
  }
  await discount.press("ArrowUp")
  assert.equal((await submitted()).discount, "0.25")
  await discount.fill("12,5")
  await price.fill("-1.234,56 €")
  await price.press("Tab")
  assert.deepEqual(await submitted(), { discount: "0.125", price: "-1234.56" })
  assert.deepEqual(errors, [])
  await page.close()
})

test("slider marks follow the value and meter segments reach the styles", async () => {
  const { page, errors } = await render(`
    <hui-slider class="hui-slider" value="40" show-value="active"
      marks='[{"value":0,"label":"Low"},{"value":50},{"value":100,"label":"High"}]'></hui-slider>
    <hui-meter class="hui-meter" value="60" data-segments="5" aria-label="Score"></hui-meter>`)
  const filled = () => page.locator(".hui-slider-mark").evaluateAll((marks) => marks.map((mark) => mark.hasAttribute("data-filled")))
  assert.deepEqual(await filled(), [true, false, false])
  await page.getByRole("slider").press("End")
  assert.deepEqual(await filled(), [true, true, true])
  assert.deepEqual(await page.locator(".hui-slider-mark-label").allTextContents(), ["Low", "High"])
  assert.match(await page.locator(".hui-meter-track").evaluate((track) => getComputedStyle(track).maskImage), /gradient/)
  assert.deepEqual(errors, [])
  await page.close()
})

test("a wide row of tabs fades its edges and brings the selected tab into view", async () => {
  const names = Array.from({ length: 14 }, (_, index) => `Section ${index + 1}`)
  const { page, errors } = await render(`
    <hui-tabs class="hui-tabs" value="14" style="width: 320px">
      <div class="hui-tabs-list" aria-label="Sections">
        ${names.map((name, index) => `<button class="hui-tabs-trigger" type="button" data-value="${index + 1}">${name}</button>`).join("")}
      </div>
    </hui-tabs>`)
  const list = page.getByRole("tablist")
  const inView = (name) => page.waitForFunction((label) => {
    const row = document.querySelector(".hui-tabs-list").getBoundingClientRect()
    const tab = [...document.querySelectorAll(".hui-tabs-trigger")].find((item) => item.textContent === label).getBoundingClientRect()
    return tab.left >= row.left - 1 && tab.right <= row.right + 1
  }, name)
  await inView("Section 14")
  assert.equal(await list.getAttribute("data-overflowing"), "")
  assert.equal(await page.evaluate(() => scrollY), 0)
  await page.locator("hui-tabs").evaluate((tabs) => { tabs.value = "1" })
  await inView("Section 1")
  const first = page.getByRole("tab", { name: "Section 1", exact: true })
  await first.press("End")
  await inView("Section 14")
  assert.equal(await first.getAttribute("aria-selected"), "true")
  assert.equal(await first.getAttribute("tabindex"), "0")
  assert.equal(await page.evaluate(() => document.activeElement.textContent), "Section 14")
  await page.keyboard.press("ArrowLeft")
  await page.keyboard.press("ArrowLeft")
  await page.waitForFunction(() => {
    const list = document.querySelector(".hui-tabs-list")
    const row = list.getBoundingClientRect()
    const tab = document.activeElement.getBoundingClientRect()
    const fade = parseFloat(getComputedStyle(list).getPropertyValue("--tabs-fade-left"))
    return document.activeElement.textContent === "Section 12" && tab.left >= row.left + fade - 1
  })
  await page.evaluate(() => document.activeElement.blur())
  assert.equal(await first.getAttribute("tabindex"), "0")
  assert.deepEqual(errors, [])
  await page.close()
})

test("a double click on a handle restores the starting sizes", async () => {
  const { page, errors } = await render(`
    <hui-resizable-panel-group class="hui-resizable-panel-group" style="width: 600px; height: 100px">
      <div class="hui-resizable-panel" default-size="30">List</div>
      <div class="hui-resizable-handle"></div>
      <div class="hui-resizable-panel" default-size="70">Detail</div>
    </hui-resizable-panel-group>`)
  const handle = page.getByRole("separator")
  await handle.press("Shift+ArrowRight")
  assert.equal(await handle.getAttribute("aria-valuenow"), "40")
  await handle.dblclick()
  assert.equal(await handle.getAttribute("aria-valuenow"), "30")
  assert.deepEqual(errors, [])
  await page.close()
})

test("a splitter respects its neighbor and restores its most recent width", async () => {
  const { page, errors } = await render(`
    <hui-resizable-panel-group style="width: 600px; height: 100px">
      <div class="hui-resizable-panel" default-size="30" min-size="20" collapsible>List</div>
      <div class="hui-resizable-handle"></div>
      <div class="hui-resizable-panel" min-size="35">Details</div>
    </hui-resizable-panel-group>`)
  const handle = page.getByRole("separator")
  assert.equal(await handle.getAttribute("aria-valuenow"), "30")
  assert.equal(await handle.getAttribute("aria-valuemax"), "65")
  await page.locator("hui-resizable-panel-group").evaluate((group) => group.resizePanel(group.firstElementChild, 46))
  await handle.press("Enter")
  assert.equal(await handle.getAttribute("aria-valuenow"), "0")
  await handle.press("Enter")
  assert.equal(await handle.getAttribute("aria-valuenow"), "46")
  await handle.press("End")
  assert.equal(await handle.getAttribute("aria-valuenow"), "65")
  assert.deepEqual(errors, [])
  await page.close()
})

test("fractional sliders keep marks and range labels inside the track", async () => {
  const { page, errors } = await render(`
    <div dir="rtl" style="width: 200px; padding-block: 40px">
      <span id="discount">Discount</span>
      <hui-slider style="margin-top: 32px" aria-labelledby="discount" value="0.5" max="0.75" step="0.05" show-value
        format='{"style":"percent"}' marks='[{"value":-1},{"value":0,"label":"Minimum"},{"value":0},{"value":0.75,"label":"Maximum"}]'></hui-slider>
      <hui-slider value="49,51" multiple show-value style="margin-top: 48px"></hui-slider>
    </div>`)
  const single = page.getByRole("slider", { name: "Discount" })
  const bubbles = page.locator(".hui-slider-thumb-label")
  assert.deepEqual(await bubbles.allTextContents(), ["50%", "49 – 51"])
  assert.equal(await page.locator(".hui-slider-mark").count(), 2)
  for (const key of ["Home", "End"]) {
    await single.press(key)
    assert.equal(await bubbles.first().textContent(), key === "Home" ? "0%" : "75%")
    const fit = await page.locator(".hui-slider-thumb-label,.hui-slider-mark-label").evaluateAll(labels => labels.map(label => {
      const rect = label.getBoundingClientRect()
      const track = label.closest(".hui-slider-track").getBoundingClientRect()
      return rect.left >= track.left - 1 && rect.right <= track.right + 1
    }))
    assert.deepEqual(fit, [true, true, true, true])
  }
  const range = page.locator("hui-slider").last()
  await range.evaluate(slider => slider.setAttribute("show-value", "active"))
  const track = await range.locator(".hui-slider-track").boundingBox()
  await page.mouse.move(track.x + 30, track.y + 3)
  await page.mouse.down()
  await page.mouse.move(track.x + 60, track.y + 3)
  await page.waitForSelector(".hui-slider-thumb[data-dragging]")
  await page.waitForFunction(() => [...document.querySelectorAll("hui-slider[multiple] .hui-slider-thumb-label")].filter(
    label => getComputedStyle(label).opacity === "1" && getComputedStyle(label).visibility === "visible").length === 1)
  await page.mouse.up()
  assert.equal(await page.locator(".hui-slider-thumb[data-dragging]").count(), 0)
  assert.deepEqual(errors, [])
  await page.close()
})

test("vertical range labels clear the handles in both reading directions", async () => {
  const { page, errors } = await render(`
    <div style="height: 180px; display: flex; justify-content: space-evenly">
      <hui-slider orientation="vertical" dir="ltr" value="50,68" multiple show-value></hui-slider>
      <hui-slider orientation="vertical" dir="rtl" value="50,68" multiple show-value></hui-slider>
    </div>`)
  const sliders = page.locator("hui-slider")
  assert.equal(await sliders.count(), 2)
  for (const slider of await sliders.all()) {
    const value = slider.locator(".hui-slider-thumb-label")
    assert.equal(await value.textContent(), "50 – 68")
    const aligned = () => slider.evaluate(root => {
      const bubble = root.querySelector(".hui-slider-thumb-label").getBoundingClientRect()
      const [low, high] = Array.from(root.querySelectorAll(".hui-slider-thumb-visual"),
        node => node.getBoundingClientRect())
      const beside = root.dir === "rtl" ? bubble.left > low.right : bubble.right < low.left
      return beside && Math.abs((bubble.top + bubble.bottom) / 2 - (low.bottom + high.top) / 2) < 1
    })
    assert.equal(await aligned(), true)
    await slider.getByRole("slider").last().press("End")
    assert.equal(await value.textContent(), "50 – 100")
    assert.equal(await aligned(), true)
  }
  assert.deepEqual(errors, [])
  await page.close()
})

test("measurements handle fractional ranges, zero maxima and invalid segment counts", async () => {
  const { page, errors } = await render(`
    <hui-meter min="0.25" max="0.75" value="0.5" data-segments="4" aria-label="Fraction"></hui-meter>
    <hui-progress min="-10" max="0" value="15" aria-label="Reading"></hui-progress>`)
  const ring = page.getByRole("meter")
  const bar = page.getByRole("progressbar")
  assert.equal(await ring.getAttribute("aria-valuetext"), "50%")
  assert.equal(await bar.getAttribute("aria-valuenow"), "0")
  assert.equal(await bar.getAttribute("aria-valuetext"), "100%")
  await ring.evaluate(meter => meter.setAttribute("data-segments", "-1"))
  assert.equal(await ring.evaluate(meter => meter.style.getPropertyValue("--hui-meter-segments")), "")
  assert.equal(await ring.locator(".hui-meter-track").evaluate(track => getComputedStyle(track).maskImage), "none")
  assert.deepEqual(errors, [])
  await page.close()
})

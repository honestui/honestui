import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"
import { chromium } from "playwright-core"

// Exercise the distributed styles in isolation. A playground or docs page
// can hide missing base styles, especially on compound components.
for (const stylesheet of ["html.css", "html.embed.css"]) {
  test(`${stylesheet} preserves system colors on controls generated without data-slot`, async (t) => {
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const page = await browser.newPage({ forcedColors: "active", reducedMotion: "reduce" })
    const css = await readFile(new URL(`../../dist/${stylesheet}`, import.meta.url), "utf8")
    await page.setContent(`<!doctype html><style>${css}</style>
      <span class="hui-radio" data-checked><span class="hui-radio-indicator" data-checked></span></span>
      <span class="hui-switch" data-unchecked><span class="hui-switch-thumb" data-unchecked></span></span>
      <button class="hui-toggle-group-item" data-pressed aria-pressed="true">In review</button>
      <div class="hui-slider-track"><div class="hui-slider-indicator"></div></div>
      <span id="palette" style="color: CanvasText; background: Highlight; forced-color-adjust: none"></span>`)
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme, forcedColors: "active" })
      const colors = await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme
        const style = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo)
        return {
          text: style("#palette").color,
          highlight: style("#palette").backgroundColor,
          radioDot: style(".hui-radio-indicator", "::before").backgroundColor,
          switchThumb: style(".hui-switch-thumb").backgroundColor,
          pressed: style(".hui-toggle-group-item").outlineStyle,
          sliderFill: style(".hui-slider-indicator").backgroundColor,
          sliderBorder: style(".hui-slider-track").borderWidth,
        }
      }, colorScheme)
      assert.equal(colors.radioDot, colors.text)
      assert.equal(colors.switchThumb, colors.text)
      assert.equal(colors.pressed, "solid")
      assert.equal(colors.sliderFill, colors.highlight)
      assert.equal(colors.sliderBorder, "1px")
    }
  })

  test(`${stylesheet} works without a reset or example classes`, async (t) => {
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const page = await browser.newPage({ reducedMotion: "reduce" })
    const css = await readFile(new URL(`../../dist/${stylesheet}`, import.meta.url), "utf8")
    const markup = async (name) => readFile(new URL(`../generated/markup/${name}.html`, import.meta.url), "utf8")
    await page.setContent(`<!doctype html><html data-theme="light"><style>${css}</style>
      <body><main>
        ${await markup("card")}
        ${await markup("progress")}
        ${await markup("meter")}
        ${await markup("toolbar")}
        ${await markup("group")}
        ${await markup("tabs")}
        <div data-theme="dark" data-accent-color="orange">
          <button class="hui-select-trigger" data-size="medium">Font</button>
          <button class="hui-select-trigger hui-toolbar-button" data-size="medium">Font</button>
        </div>
      </main></body></html>`)
    await page.locator(".hui-card-title").evaluate(el => { el.textContent = "Workspace settings" })
    await page.locator(".hui-card-footer").evaluate(el => {
      el.innerHTML = '<button class="hui-button">Save</button><button class="hui-button" data-variant="outline">Cancel</button>'
    })
    await page.locator(".hui-tabs-trigger").first().evaluate(el => {
      el.textContent = "Workspace administration and billing preferences"
    })
    const [select, composed] = await page.locator(".hui-select-trigger").evaluateAll(
      elements => elements.map(el => {
        const style = getComputedStyle(el)
        return [style.padding, style.fontSize, style.borderRadius, style.lineHeight]
      })
    )
    assert.deepEqual(composed, select, "composed toolbar controls retain their own styles")
    const ring = await page.locator(".hui-select-trigger").first().evaluate(el => {
      el.style.outline = "var(--hui-focus-ring)"
      el.style.color = "var(--hui-color-border-accent-emphasis)"
      return [getComputedStyle(el).outlineColor, getComputedStyle(el).color]
    })
    assert.equal(ring[0], ring[1], "focus follows the local accent")
    const bounds = (name) => page.locator(".hui-" + name).first().boundingBox()
    for (const width of [320, 600]) {
      await page.setViewportSize({ width, height: 900 })
      for (const theme of ["light", "dark"]) {
        await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
        const title = await bounds("card-title")
        const description = await bounds("card-description")
        const action = await bounds("card-action")
        assert.ok(title.height <= 50, "the action must not squeeze the title into a vertical column")
        assert.ok(description.y >= title.y + title.height)
        if (width === 320) assert.ok(action.y >= description.y + description.height)
        else assert.ok(action.x >= title.x + title.width)
        const [save, cancel] = await page.locator(".hui-card-footer button").evaluateAll(
          buttons => buttons.map(button => button.getBoundingClientRect().toJSON())
        )
        assert.ok(cancel.left > save.right, "footer actions have a gap")
        for (const component of ["meter", "progress"]) {
          const label = await bounds(component + "-label")
          const value = await bounds(component + "-value")
          const track = await bounds(component + "-track")
          assert.ok(Math.abs(label.y - value.y) < 3, "value aligns with label")
          assert.ok(value.x >= label.x + label.width)
          assert.ok(track.y >= label.y + label.height)
          assert.equal(track.width, (await bounds(component)).width)
        }
        assert.ok((await bounds("toolbar-button")).height >= 28)
        assert.ok((await bounds("group-item")).height >= 28)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      }
    }
    const phone = await browser.newPage({ hasTouch: true, viewport: { width: 360, height: 740 } })
    await phone.setContent(`<!doctype html><html data-theme="light"><style>${css}</style>
      <body>${await markup("input")}${await markup("textarea")}${await markup("field")}</body></html>`)
    const sizes = await phone.locator("input,textarea").evaluateAll(
      fields => fields.map(el => parseFloat(getComputedStyle(el).fontSize))
    )
    assert.ok(sizes.length >= 3 && sizes.every(size => size >= 16), "phone text entry avoids focus zoom")
  })
}

import assert from "node:assert/strict"
import { test } from "node:test"
import { open } from "./harness.mjs"

test("chart renders from JSON and reports invalid embed types", async () => {
  const { page, errors } = await open("embeds.html")
  const chart = page.locator("hui-chart")
  const canvas = chart.locator("canvas").first()
  await canvas.waitFor()
  const size = await canvas.boundingBox()
  assert.ok(size.width > 100 && size.height > 100)
  await chart.evaluate(element => {
    const script = element.querySelector('script[type="application/json"]')
    const definition = JSON.parse(script.textContent)
    definition.data.push({ day: "Thursday", orders: 31 })
    script.firstChild.data = JSON.stringify(definition)
  })
  await canvas.waitFor()
  const error = await chart.evaluate(element => new Promise(resolve => {
    element.addEventListener("embed-error", event => resolve(event.detail.message), { once: true })
    element.type = "unknown"
  }))
  assert.match(error, /Unknown hui-chart type/)
  await canvas.waitFor({ state: "detached" })
  await chart.evaluate(element => { element.type = "bar" })
  await canvas.waitFor()
  const unmounted = await chart.evaluate(element => {
    element.remove()
    return element.querySelector(".hui-embed-mount").childNodes.length
  })
  assert.equal(unmounted, 0)
  assert.deepEqual(errors, [])
  await page.close()
})

test("chart JSON preserves numeric labels without requiring a callback", async () => {
  const { page, errors } = await open("embeds.html", { reducedMotion: "reduce" })
  const chart = page.locator("hui-chart")
  await chart.evaluate(element => {
    element.type = "gauge"
    element.options = {
      value: 72.5, max: 100, dataKey: "target",
      config: { target: { label: "of monthly target" } },
      parts: [
        { part: "Arc", type: "semi", thickness: 16 },
        { part: "Center", valueFormatter: { type: "number", digits: 1, suffix: "%" } },
      ],
    }
  })
  await chart.getByText("72.5%", { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  await page.close()
})

test("chart definitions can forward a selection as a bubbling DOM event", async () => {
  const { page, errors } = await open("embeds.html", { reducedMotion: "reduce" })
  const chart = page.locator("hui-chart")
  await chart.evaluate(element => {
    element.parentElement.addEventListener("chart-value-change", event => {
      element.dataset.selection = event.detail.name
    }, { once: true })
    element.type = "bar-list"
    element.options = {
      data: [{ source: "Google", visits: 4 }, { source: "Direct", visits: 3 }],
      config: { visits: { label: "Visits" } },
      nameKey: "source", valueKey: "visits",
      events: ["onValueChange"],
    }
  })
  await chart.getByRole("button", { name: /Google/ }).click()
  assert.equal(await chart.getAttribute("data-selection"), "Google")
  assert.deepEqual(errors, [])
  await page.close()
})

test("shader wrappers preserve authored nodes and restore them on disconnect", async () => {
  const { page } = await open("embeds.html", { reducedMotion: "reduce" })
  const text = page.locator("hui-shader[name=shimmer-text]")
  await text.locator(".hui-shimmer-text strong").waitFor()
  assert.equal(await text.locator("strong").textContent(), "Project ready")
  const border = page.locator("hui-shader[name=pulsing-border]")
  await border.locator(".hui-embed-mount button").waitFor()
  const restored = await border.evaluate(element => {
    const button = element.querySelector("button")
    element.remove()
    return button.parentElement === element
  })
  assert.equal(restored, true)
  await page.close()
})

test("the standalone shader stylesheet keeps the glass panel centered in its scene", async () => {
  const { page, errors } = await open("embeds.html", { reducedMotion: "reduce" })
  await page.evaluate(async () => {
    document.querySelector('link[href$="/charts.css"]')?.remove()
    const css = document.createElement("link")
    css.rel = "stylesheet"
    css.href = "../../dist/embeds/shaders.css"
    await new Promise((resolve, reject) => {
      css.onload = resolve
      css.onerror = reject
      document.head.append(css)
    })
    document.body.insertAdjacentHTML("beforeend", `
      <div id="glass-scene" class="relative grid h-80 w-full place-items-center overflow-hidden">
        <div><hui-shader name="liquid-glass" height="" data-layout="contents">
          <button class="px-3 py-1.5">Rewrite</button>
        </hui-shader></div>
      </div>
    `)
  })
  const scene = page.locator("#glass-scene")
  const panel = scene.locator('[data-slot="liquid-glass"]')
  await panel.waitFor()
  const frame = await scene.boundingBox()
  const glass = await panel.boundingBox()
  assert.equal(frame.height, 320)
  assert.ok(glass.width < frame.width / 2)
  assert.ok(Math.abs(glass.x + glass.width / 2 - frame.x - frame.width / 2) < 1)
  assert.deepEqual(errors, [])
  await page.close()
})

test("a chart render error reports once and the next definition can recover", { timeout: 8000 }, async () => {
  const { page } = await open("embeds.html")
  const chart = page.locator("hui-chart")
  await chart.locator("canvas").first().waitFor()
  const errors = await chart.evaluate(element => new Promise(resolve => {
    const messages = []
    element.addEventListener("embed-error", event => {
      messages.push(event.detail.message)
      if (messages.length === 1) setTimeout(() => resolve(messages), 100)
    })
    element.type = "scatter"
    element.options = {
      data: [{ x: 2, y: 3 }], config: {}, xDataKey: "x", yDataKey: "y",
      parts: [{ part: "Scatter" }],
    }
  }))
  assert.equal(errors.length, 1)
  await chart.evaluate(element => {
    element.type = "bar"
    element.options = null
  })
  await chart.locator("canvas").first().waitFor()
  await page.close()
})

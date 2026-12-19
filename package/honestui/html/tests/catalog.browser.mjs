import assert from "node:assert/strict"
import { test } from "node:test"
import { open } from "./harness.mjs"

async function catalogPage() {
  const result = await open("embeds.html")
  await result.page.addStyleTag({ url: "/dist/embeds/catalog.css" })
  await result.page.evaluate(async () => {
    await import("/dist/embeds/catalog.js")
    document.querySelector("main").replaceChildren()
  })
  return result
}

test("catalog accepts JSON, live callbacks, nested parts and generated replies", async () => {
  const { page, errors } = await catalogPage()
  await page.evaluate(() => {
    document.querySelector("main").innerHTML = `
      <hui-catalog type="animated/action-swap#ActionSwapButton">
        <script type="application/json">{"items":[{"id":"a","label":"Follow"},{"id":"b","label":"Following"}]}</script>
      </hui-catalog>`
  })
  const element = page.locator("hui-catalog")
  await element.getByRole("button", { name: "Follow" }).waitFor()
  await element.evaluate(el => {
    el.options = {
      items: [{ id: "a", label: "Start" }, { id: "b", label: "Stop" }],
      onValueChange(value) { el.dataset.selected = value },
    }
  })
  await element.getByRole("button", { name: "Start" }).click()
  assert.equal(await element.getAttribute("data-selected"), "b")
  await element.evaluate(el => {
    el.type = "ui/card#Card"
    el.options = { children: { $hui: "ui/button#Button", children: "Save" } }
  })
  await element.getByRole("button", { name: "Save" }).waitFor()
  await element.evaluate(el => {
    el.type = "generative/renderer"
    el.options = { response: 'root = TextContent("Hello from the renderer")' }
  })
  await element.getByText("Hello from the renderer").waitFor()
  const downloads = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter(entry => entry.name.includes("/embeds/chunks/")).map(entry => entry.decodedBodySize))
  assert.ok(downloads.every(bytes => bytes < 2_000_000), "ordinary catalog types should not load the entire icon set")
  const error = await element.evaluate(el => new Promise(resolve => {
    el.addEventListener("embed-error", event => resolve(event.detail.message), { once: true })
    el.options = null
    el.setAttribute("props", "[]")
  }))
  assert.match(error, /must be an object/)
  assert.deepEqual(errors, [])
  await page.close()
})

test("a plain HTML GenUI reply loads its own WebAssembly and keeps a live control through streaming", async () => {
  const { page, errors } = await catalogPage()
  const modules = []
  page.on("response", response => {
    if (response.url().endsWith("emscripten-module.wasm"))
      modules.push([response.status(), response.headers()["content-type"]])
  })
  const prefix = [
    "Change the **batch size**.",
    "~~~genui",
    "const [n, setN] = useState(7)",
    '<card><stepper label="Bagels" min={1} max={24} value={n} onChange={setN}/>',
  ].join("\n")
  await page.evaluate(content => {
    const el = document.createElement("hui-catalog")
    el.type = "generative/reply"
    el.options = { content, isStreaming: true }
    document.querySelector("main").append(el)
  }, prefix)
  const answer = page.locator("hui-catalog")
  const more = answer.getByRole("button", { name: "Increase Bagels" })
  await more.click()
  assert.equal(await answer.locator("strong").textContent(), "batch size")
  await answer.evaluate((el, text) => {
    el.options = { content: text, isStreaming: false }
  }, prefix + '\n<metric label="Bread flour" value={n * 75} unit="g"/></card>\n~~~')
  await answer.getByText(/^600\s*g$/).waitFor()
  await more.click()
  await answer.getByText(/^675\s*g$/).waitFor()
  assert.deepEqual(modules, [[200, "application/wasm"]])
  assert.deepEqual(errors, [])
  await page.close()
})

test("all catalog demos, screens and blocks mount from the published assets", async () => {
  const { page } = await catalogPage()
  const types = await page.evaluate(async () => (await (await fetch("/dist/embeds/catalog.json")).json())
    .filter(name => /^(demo|screen|block)\//.test(name)))
  assert.ok(types.length > 0)
  for (let index = 0; index < types.length; index += 10) {
    const batch = types.slice(index, index + 10)
    await page.evaluate(names => {
      const main = document.querySelector("main")
      main.replaceChildren()
      for (const name of names) {
        const el = document.createElement("hui-catalog")
        el.type = name
        el.addEventListener("embed-error", event => { el.dataset.error = event.detail.message })
        main.append(el)
      }
    }, batch)
    await page.waitForFunction(() => [...document.querySelectorAll("main > hui-catalog")].every(el =>
      el.dataset.error || el.querySelector(".hui-embed-mount")?.childNodes.length))
    const failed = await page.locator("hui-catalog[data-error]").evaluateAll(els => els.map(el => [el.type, el.dataset.error]))
    assert.deepEqual(failed, [])
  }
  await page.close()
})

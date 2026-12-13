import assert from "node:assert/strict"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import { chromium } from "playwright-core"

// Bundle the same entry points a React app imports. No site CSS, preflight,
// utility generation or demo wrappers should be necessary to see a plot.
test("standalone plots and effects respect their own and their host's dimensions", async (t) => {
  const root = fileURLToPath(new URL("../../", import.meta.url))
  const bundle = await build({
    stdin: {
      resolveDir: root,
      loader: "tsx",
      contents: `
        import { createRoot } from "react-dom/client"
        import { BarChart } from "honestui/charts"
        import { Silk, Aurora, AiGlowBorder, PulsingBorder, AudioOrb, ChromaticImage } from "honestui/shaders"

        const data = [{ month: "Jan", value: 13 }, { month: "Feb", value: 24 }]
        const config = { value: { label: "Orders", colors: { light: ["#2563eb"] } } }
        const Plot = ({ className }) => (
          <BarChart className={className} data={data} config={config}>
            <BarChart.XAxis dataKey="month" />
            <BarChart.Bar dataKey="value" />
            <BarChart.Legend />
          </BarChart>
        )
        createRoot(document.querySelector("main")).render(<>
          <div style={{ display: "grid" }}>
            <div><Silk className="tall" /></div>
          </div>
          <Plot />
          <div data-theme="dark"><Plot className="custom" /></div>
          <Silk><button>Open</button></Silk>
          <div style={{ height: 103 }}><Aurora /></div>
          <Aurora />
          <AiGlowBorder>Ask</AiGlowBorder>
          <PulsingBorder>Listening</PulsingBorder>
          <AudioOrb />
          <ChromaticImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='30'/%3E" alt="Preview" />
        </>)
      `,
    },
    jsx: "automatic",
    bundle: true,
    write: false,
    define: { "process.env.NODE_ENV": '"production"' },
  })
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: "reduce" })
  await page.setContent(`<!doctype html><style>main {width:320px} .custom {height:174px} .tall {height:256px}</style>
    <button id="host">Outside</button><main></main>`)
  const outside = () => page.locator("#host").evaluate(el => el.offsetHeight)
  const height = await outside()
  await page.addStyleTag({ path: root + "dist/charts.css" })
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  await page.locator("[data-hui-chart] canvas").first().waitFor({ timeout: 10000 })
  const plots = await page.locator("[data-hui-chart]").evaluateAll(nodes => nodes.map(node => ({
    height: node.clientHeight,
    overflow: node.scrollWidth - node.clientWidth,
    color: getComputedStyle(node).color,
  })))
  assert.deepEqual(plots.map(p => p.height), [288, 174])
  assert.ok(plots.every(p => p.overflow === 0))
  assert.notEqual(plots[0].color, plots[1].color)
  assert.equal(await outside(), height)
  assert.equal(await page.locator(".tall").evaluate(el => el.clientWidth), 320)
  const silk = page.locator(".hui-effect").filter({ hasText: "Open" })
  assert.equal(await silk.evaluate(el => getComputedStyle(el).position), "relative")
  assert.equal(await silk.evaluate(el => el.clientHeight), 180)
  assert.equal(await page.locator(".hui-shader-fill").first().evaluate(el => el.clientHeight), 103)
  assert.equal(await page.locator(".hui-shader-fill").nth(1).evaluate(el => el.clientHeight), 180)
  assert.equal(await page.locator(".hui-image-effect").evaluate(el => el.clientHeight), 180)
  assert.equal(await page.locator("main").evaluate(el => el.scrollWidth), 320)
  assert.equal(await page.locator('[data-slot="audio-orb"] [role="status"]').evaluate(el => el.clientHeight), 1)
  await silk.getByRole("button").click({ timeout: 3000 })
})

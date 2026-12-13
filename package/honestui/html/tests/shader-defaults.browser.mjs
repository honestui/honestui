import assert from "node:assert/strict"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import { chromium } from "playwright-core"

test("standalone shader surfaces", async (t) => {
  const bundle = await build({
    stdin: {
      resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
      loader: "tsx",
      contents: `
        import { createRoot } from "react-dom/client"
        import * as shaders from "honestui/shaders"
        const root = createRoot(document.querySelector("main"))
        window.show = (name, paused) => {
          const Shader = shaders[name]
          const source = name === "Pixelate"
            ? { src: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="cyan"/></svg>'), alt: "Test image" }
            : {}
          root.render(<section key={name} data-frame={name + paused}><Shader {...source} paused={paused} /></section>)
        }
      `,
    },
    jsx: "automatic",
    bundle: true,
    write: false,
    define: { "process.env.NODE_ENV": '"production"' },
  })
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 320, height: 240 } })
  await page.setContent("<!doctype html><style>body{margin:0;background:#151820;color:white}</style><main></main>")
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  async function show(name, paused = true) {
    await page.evaluate(args => window.show(...args), [name, paused])
    await page.locator('[data-frame="' + name + paused + '"]').waitFor({ timeout: 5000 })
  }

  await t.test("small surfaces paint a visible initial frame and retain Fluid on pause", async (t) => {
    if (!await page.evaluate(() => document.createElement("canvas").getContext("webgl2")?.getExtension("EXT_color_buffer_float") != null)) {
      return t.skip("Floating point WebGL2 unavailable")
    }
    for (const name of ["Ripple", "ReactionDiffusion", "Fluid", "GradientBlinds"]) {
      if (name === "GradientBlinds") await page.evaluate(() => { document.body.style.background = "white" })
      await show(name, name !== "Fluid")
      const canvas = page.locator("main canvas")
      await canvas.waitFor({ timeout: 5000 })
      if (name === "Fluid") {
        const original = await canvas.elementHandle()
        await show(name)
        assert.ok(await original.evaluate(node => node.isConnected))
      } else {
        assert.equal(await page.locator(".hui-still:visible").count(), 0)
      }
      // Read the composited image so blend modes and transparent canvases count.
      const png = await page.locator("main").screenshot()
      const range = await page.evaluate(async bytes => {
        const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], { type: "image/png" }))
        const ctx = document.createElement("canvas").getContext("2d")
        ctx.drawImage(bitmap, 0, 0, 96, 54)
        bitmap.close()
        const pixels = ctx.getImageData(0, 0, 96, 54).data.filter((_, i) => i % 4 === 2)
        return Math.max(...pixels) - Math.min(...pixels)
      }, [...png])
      assert.ok(range > 10, name + " should have visible contrast")
    }
  })

  await t.test("Pixelate has no gap between the source image and its first rendered frame", async (t) => {
    if (!await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2")))) {
      return t.skip("WebGL2 unavailable")
    }
    await show("Pixelate")
    const opacity = await page.evaluate(async () => {
      const img = document.querySelector("main img")
      for (let i = 0; i < 120; i++) {
        await new Promise(requestAnimationFrame)
        if (getComputedStyle(img).opacity === "0") {
          return getComputedStyle(document.querySelector("main canvas")).opacity
        }
      }
      return "image never loaded"
    })
    assert.equal(opacity, "1")
  })

  await t.test("decorative layers remain visible without WebGL and do not intercept input", async () => {
    await page.evaluate(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes("webgl") ? null : original.call(this, type, ...args)
      }
    })
    for (const name of [
      "AudioOrb", "ContourLines", "DotGrid", "DottedGlobe", "Guilloche", "IridescentFoil",
      "IsoBlocks", "LineWaves", "LiquidMetal", "MagnetField", "Metaballs", "PerspectiveGrid",
      "ReactionDiffusion", "Ripple", "SignalGrid", "Silk", "Truchet", "Voronoi", "Water",
    ]) {
      await show(name)
      const layer = page.locator(".hui-still")
      assert.ok(await layer.isVisible(), name)
      assert.equal(await layer.getAttribute("aria-hidden"), "true", name)
      assert.equal(await layer.evaluate(el => getComputedStyle(el).pointerEvents), "none", name)
      assert.equal(await page.evaluate(() => document.body.scrollWidth), 320, name)
    }
  })
})

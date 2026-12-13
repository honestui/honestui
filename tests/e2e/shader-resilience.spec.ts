import { expect, test, type Page } from "@playwright/test"

async function mount(page: Page, slug: string) {
  await page.goto("/docs/shaders/" + slug, { waitUntil: "domcontentloaded" })
  const preview = page.locator(`[data-component-preview="${slug}-demo"]`)
  await preview.scrollIntoViewIfNeeded()
  return preview
}

for (const slug of ["blinds", "grainient", "light-rays", "mesh-gradient"]) {
  test(slug + " has a static surface when WebGL is unavailable", async ({ page }) => {
    const errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
        apply(target, canvas, args) {
          return /webgl/i.test(args[0]) ? null : Reflect.apply(target, canvas, args)
        },
      })
    })
    const preview = await mount(page, slug)
    const surface = preview.locator("[data-fallback].hui-shader")
    await expect(surface).toBeVisible()
    await expect(surface.locator("canvas")).toHaveCount(0)
    expect(await surface.evaluate((el) => getComputedStyle(el, "::before").backgroundImage)).toContain("gradient")
    expect(errors).toEqual([])
  })
}

for (const slug of ["mesh-gradient", "dot-grid", "pixelate"]) {
  test(slug + " rebuilds a single working canvas after context restoration", async ({ page }) => {
    // A deterministic local texture keeps the image test independent of the CDN.
    await page.route("https://images.unsplash.com/**", (route) => route.fulfill({
      contentType: "image/svg+xml",
      headers: { "access-control-allow-origin": "*" },
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="60"><rect width="90" height="60" fill="teal"/></svg>',
    }))
    const preview = await mount(page, slug)
    const canvas = preview.locator("canvas")
    await expect(canvas).toHaveCount(1)
    await expect(canvas).toHaveCSS("opacity", "1")
    const extension = await canvas.evaluateHandle((node: HTMLCanvasElement) =>
      node.getContext("webgl2")?.getExtension("WEBGL_lose_context"))
    test.skip(!(await extension.evaluate((ext) => Boolean(ext))), "WebGL context loss is unavailable")
    await extension.evaluate((ext) => ext!.loseContext())
    await expect(canvas).toHaveAttribute("data-context-lost", "")
    if (slug === "pixelate") await expect(preview.locator("img").first()).toHaveCSS("opacity", "1")
    await extension.evaluate((ext) => ext!.restoreContext())
    await expect(canvas).toHaveCount(1)
    await expect(canvas).toBeVisible()
    await expect(canvas).not.toHaveAttribute("data-context-lost", "")
    await expect(canvas).toHaveCSS("opacity", "1")
    expect(await canvas.evaluate((node: HTMLCanvasElement) => node.getContext("webgl2")?.isContextLost())).toBe(false)
  })
}

test("shader controls support precise edits, reversible palettes, and reset", async ({ page }) => {
  await mount(page, "mesh-gradient")
  const panel = page.getByRole("region", { name: "Mesh Gradient controls" })
  const speed = panel.getByRole("textbox", { name: "Speed value" })
  await speed.fill("1.13")
  await speed.press("Enter")
  await expect(speed).toHaveValue("1.15")
  await speed.fill("0.75")
  await speed.press("Escape")
  await expect(speed).toHaveValue("1.15")
  const first = panel.getByRole("textbox", { name: "Color 1", exact: true })
  await first.fill("abc")
  await first.press("Enter")
  await expect(first).toHaveValue("#aabbcc")
  await first.fill("#ab1234")
  await expect(first).toBeFocused()
  await panel.getByRole("button", { name: "Reverse colors" }).click()
  await expect(panel.getByRole("textbox", { name: "Color 4", exact: true })).toHaveValue("#ab1234")
  await panel.getByRole("button", { name: "Reset" }).click()
  await expect(speed).toHaveValue("0.5")
  await expect(first).toHaveValue("#f3ebe2")
})

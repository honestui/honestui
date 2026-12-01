// Shared setup for the browser tests: one static server and one Chromium for
// the whole run. Tests open a playground page and drive it as a person would.
import { after, before } from "node:test"
import { chromium } from "playwright-core"
import { serve } from "../../scripts/html/serve.mjs"

let browser
let site

before(async () => {
  site = await serve()
  browser = await chromium.launch()
})

after(async () => {
  await browser?.close()
  site?.server.close()
})

/** Open a playground page. Page errors fail the test that opened it. */
export async function open(file, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, ...options })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto(`${site.url}/html/playground/${file}`)
  await page.waitForFunction(() => document.readyState === "complete")
  // Elements sync in a microtask after they connect.
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
  return { page, errors }
}

// Checks that the framework-free stylesheet renders every component exactly
// as the React component does.
//
// The capture step saves each render twice: once with React's own Tailwind
// classes and once with `hui-` classes. This script loads the first with a
// Tailwind build and the second with dist/html.css, then compares the
// computed style of every element, including ::before, ::after, and
// ::placeholder. Any difference is a bug in the derivation.
//
// Needs a Chromium that Playwright can find (`npx playwright install chromium`).
//
//   node scripts/html/verify-parity.mjs            every fixture
//   node scripts/html/verify-parity.mjs button     some fixtures
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import tailwindcss from "@tailwindcss/postcss"
import { chromium } from "playwright-core"
import postcss from "postcss"
import { cacheRoot, isolated, packageRoot } from "./model.mjs"

const only = process.argv.slice(2).filter((arg) => !arg.startsWith("--"))
const embed = process.argv.includes("--embed")
const pages = JSON.parse(await readFile(path.join(cacheRoot, "parity.json"), "utf8")).filter(
  (page) => !only.length || only.includes(page.id.split(" ")[0])
)
if (!pages.length) throw new Error("No captured renders. Run npm run html:capture first.")

const container = (html, index) => `<div data-parity="${index}" style="box-sizing:border-box;position:relative;padding:24px;width:640px">${html}</div>`
// Both documents share these page defaults, so only component rules differ.
const pageStyle = `html{line-height:1.5;-webkit-text-size-adjust:100%;tab-size:4;-webkit-tap-highlight-color:transparent;font-feature-settings:normal;font-variation-settings:normal}body{margin:0;font-family:Arial,sans-serif;font-size:16px;color:#111;background:#fff}:root{--font-geist-sans:Arial;--font-jetbrains-mono:monospace}`
const document = (css, body) =>
  `<!doctype html><html data-theme="light" class="light"><head><meta charset="utf-8"><style>${css}</style><style>${pageStyle}</style></head><body>${body}</body></html>`

// The reference: the site's Tailwind setup, scanning the captured markup.
await mkdir(cacheRoot, { recursive: true })
const truthMarkupPath = path.join(cacheRoot, "parity-truth.html")
// Tailwind scans this file for class names, so entities are decoded first.
await writeFile(
  truthMarkupPath,
  pages.map((page) => page.truth.replaceAll("&quot;", '"').replaceAll("&amp;", "&")).join("\n")
)
const siteCssPath = path.join(packageRoot, "src", "honest-ai", "styles", "site.css")
const siteRoot = postcss.parse(await readFile(siteCssPath, "utf8"))
const siteConfig = siteRoot.nodes
  .filter(
    (node) =>
      (node.type === "atrule" && ["custom-variant", "utility", "property", "theme"].includes(node.name)) ||
      (node.type === "rule" && node.some((child) => child.prop === "--background"))
  )
  .map((node) => (node.nodes ? node.toString() : `${node.toString()};`))
  .join("\n")
const truthEntry = path.join(packageRoot, "html", "__parity.css")
const truthSource = `@import "tailwindcss" source(none);
@import "tw-animate-css";
@source "${path.relative(path.dirname(truthEntry), truthMarkupPath).split(path.sep).join("/")}";
@import "../src/theme.css";
${siteConfig}
@layer base { * { @apply border-border outline-ring/50; } }
`
// Base UI injects this rule at runtime; the captured markup is static.
const baseUiCss = ".base-ui-disable-scrollbar{scrollbar-width:none}.base-ui-disable-scrollbar::-webkit-scrollbar{display:none}"
const truthCss = baseUiCss + (await postcss([tailwindcss({ optimize: false })]).process(truthSource, { from: truthEntry, map: false })).css
const derivedCss = await readFile(
  path.join(
    process.env.HUI_HTML_OUT ?? (isolated ? cacheRoot : path.join(packageRoot, "dist")),
    embed ? "html.embed.css" : "html.css"
  ),
  "utf8"
)
// The embed build leaves the theme's page-wide rules out on purpose.
const PAGE_WIDE = /^(font-synthesis|-webkit-font-smoothing|font-family|text-wrap)/
const HEADING = /^(font-size|font-weight|line-height|block-size|height|perspective-origin|transform-origin)$/

const browser = await chromium.launch()
const collect = async (css, bodies) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.setContent(document(css, bodies.map(container).join("")), { waitUntil: "load" })
  // Bring every animation to a fixed point, so both documents are read in
  // the same state: entrances at their end, and loops (a spinner, a shimmer)
  // at their first frame.
  await page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    for (const animation of document.getAnimations()) {
      try {
        animation.finish()
      } catch {
        try {
          animation.pause()
          animation.currentTime = 0
        } catch {
          // A scroll-driven animation has no time to set.
        }
      }
    }
  })
  await page.waitForTimeout(150)
  const result = await page.evaluate(() => {
    const PSEUDO = ["", "::before", "::after", "::placeholder", "::file-selector-button"]
    // Custom element upgrades and scripts are out of scope: the markup is static.
    return [...document.querySelectorAll("[data-parity]")].map((root) =>
      [...root.querySelectorAll("*")].map((element) => {
        const styles = {}
        for (const pseudo of PSEUDO) {
          const computed = getComputedStyle(element, pseudo || undefined)
          if ((pseudo === "::before" || pseudo === "::after") && computed.content === "none") continue
          if (pseudo === "::placeholder" && !("placeholder" in element)) continue
          if (pseudo === "::file-selector-button" && element.type !== "file") continue
          const values = {}
          for (const property of computed) {
            // Tokens are compared through the properties that read them.
            if (!property.startsWith("--")) values[property] = computed.getPropertyValue(property)
          }
          styles[pseudo] = values
        }
        return {
          tag: element.tagName.toLowerCase(),
          label: element.getAttribute("class") ?? "",
          graphic: Boolean(element.closest("svg")),
          styles,
        }
      })
    )
  })
  await page.close()
  return result
}

const [truth, derived] = await Promise.all([
  collect(truthCss, pages.map((page) => page.truth)),
  collect(derivedCss, pages.map((page) => page.derived)),
])
await browser.close()

const PLAIN_PROPERTIES = ["display", "position", "width", "height", "visibility"]
const GRAPHIC_PROPERTIES = [...PLAIN_PROPERTIES, "fill", "stroke", "stroke-width", "color", "opacity", "vertical-align"]
const failures = new Map()
let compared = 0
for (const [index, page] of pages.entries()) {
  const expected = truth[index]
  const actual = derived[index]
  if (expected.length !== actual.length) {
    failures.set(`${page.id}: element count ${expected.length} vs ${actual.length}`, [page.id])
    continue
  }
  for (const [elementIndex, element] of expected.entries()) {
    const other = actual[elementIndex]
    compared++
    for (const pseudo of new Set([...Object.keys(element.styles), ...Object.keys(other.styles)])) {
      const a = element.styles[pseudo]
      const b = other.styles[pseudo]
      if (!a || !b) {
        const key = `${other.label || element.tag}${pseudo}: pseudo-element ${a ? "missing" : "unexpected"}`
        failures.set(key, [...(failures.get(key) ?? []), page.id])
        continue
      }
      // An element with no part class has no rule of its own. The reference
      // page resets it with Tailwind's preflight and this stylesheet does not,
      // so only the properties that change what a component looks like count.
      const isPart = /(^|\s)hui-/.test(other.label)
      const properties = isPart ? Object.keys(a) : other.graphic ? GRAPHIC_PROPERTIES : PLAIN_PROPERTIES
      for (const property of properties) {
        if (a[property] === b[property]) continue
        if (embed && PAGE_WIDE.test(property)) continue
        // The theme sizes any heading that has no data-slot. The embed build
        // has no page-wide heading rules, so those parts keep their own size.
        if (embed && /^h[1-4]$/.test(element.tag) && HEADING.test(property)) continue
        const key = `${other.label || `<${element.tag}> in ${page.id.split(" ")[0]}`}${pseudo} { ${property}: ${b[property]} } expected ${a[property]}`
        failures.set(key, [...(failures.get(key) ?? []), page.id])
      }
    }
  }
}

if (failures.size) {
  const lines = [...failures].slice(0, 60).map(([key, ids]) => `  - ${key}\n      in ${ids.length} render${ids.length > 1 ? "s" : ""}, first: ${ids[0]}`)
  console.error(`${failures.size} style differences across ${pages.length} renders:\n${lines.join("\n")}`)
  if (failures.size > 60) console.error(`  ... and ${failures.size - 60} more`)
  process.exit(1)
}
console.log(`Parity verified: ${compared} elements in ${pages.length} renders match the React components.`)

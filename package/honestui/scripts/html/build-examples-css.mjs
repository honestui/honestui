// Builds the layout classes the documentation examples use.
//
// The examples arrange components with a few Tailwind utilities. A project
// without Tailwind loads this file instead. Every rule sits under
// `.hui-example`, so nothing here reaches the rest of a page.
//
//   html.examples.css        in layers, next to html.css
//   html.examples.embed.css  without layers, loaded before html.embed.css
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { compile } from "@tailwindcss/node"
import { transform } from "lightningcss"
import postcss from "postcss"
import { packageRoot } from "./model.mjs"

const SCOPE = ".hui-example"
const pkg = JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8"))
const site = postcss.parse(await readFile(path.join(packageRoot, "src/honest-ai/styles/site.css"), "utf8"))
const config = site.nodes
  .filter((node) => node.type === "atrule" && ["custom-variant", "utility", "property", "theme"].includes(node.name))
  .filter((node) => !(node.name === "custom-variant" && node.params.startsWith("dark ")))
  .map((node) => (node.nodes ? node.toString() : `${node.toString()};`))
  .join("\n\n")
const density = postcss.parse(await readFile(path.join(packageRoot, "src/density.css"), "utf8")).nodes
  .filter((node) => node.type === "atrule" && node.name === "custom-variant").map((node) => (node.nodes ? node.toString() : `${node.toString()};`)).join("\n")
const aliases = site.nodes.find((node) => node.type === "rule" && node.selector.startsWith(":root") && node.toString().includes("--muted-foreground"))
const darkAliases = site.nodes.find((node) => node.type === "rule" && node.selector === '[data-theme="dark"]')
if (!aliases || !darkAliases) throw new Error("site.css no longer defines the utility aliases")

async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map((entry) => {
    const target = path.join(directory, entry.name)
    return entry.isDirectory() ? files(target) : /\.tsx?$/.test(entry.name) ? [target] : []
  }))).flat()
}

// Utilities that reach an example through a component's markup.
const candidates = new Set([
  "block", "contents", "density-compact:hidden", "density-compact:inline", "items-stretch!", "h-auto!", "gap-px",
  "sm:mx-1", "mx-0.5", "sm:px-3", "sm:size-9", "w-[11.25rem]", "mb-[var(--hui-space-7)]", "bottom-px",
  "translate-x-0.5", "-translate-x-0.5", "rotate-10", "-rotate-10", "scale-84", "origin-bottom-left", "origin-bottom-right",
  "data-[panel-open]:[&>svg:first-of-type]:rotate-90", "[&>svg:last-child]:hidden", "[&>img]:object-contain",
])
const examples = path.join(packageRoot, "registry/default/examples")
for (const file of await files(examples)) {
  // These collections have no HTML version.
  if (/^(?:animated|marketing|product|ai)[/\\]/.test(path.relative(examples, file))) continue
  for (const [token] of (await readFile(file, "utf8")).matchAll(/[^\s"'`]+/g)) candidates.add(token)
}

const compiler = await compile(`@layer theme, base, components, utilities;
@import "tailwindcss/theme" layer(theme);
@import "tailwindcss/utilities" layer(utilities) source(none);
@import "tw-animate-css";
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));
${config}
${density}
`, { base: packageRoot, onDependency() {} })
const root = postcss.parse(compiler.build([...candidates]))

const isFrame = (rule) => rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)
const layer = (name) => root.nodes.find((node) => node.type === "atrule" && node.name === "layer" && node.params === name)
const contents = (name) => layer(name)?.nodes?.map((node) => node.toString()).join("\n") ?? ""

layer("theme")?.walkRules((rule) => {
  if (!isFrame(rule)) rule.selector = SCOPE
})
layer("utilities")?.walkRules((rule) => {
  // Nested selectors such as `&:hover` take the scope from the outer rule.
  if (isFrame(rule)) return
  for (let parent = rule.parent; parent && parent.type !== "root"; parent = parent.parent) if (parent.type === "rule") return
  rule.selectors = rule.selectors.map((selector) => `${SCOPE} ${selector}`)
})

// The part of Tailwind's reset the utilities rely on. Elements with a hui-
// class have their own reset in html.css.
const plain = `${SCOPE} :where(:not([class*="hui-"]))`
const within = (tags) => `${SCOPE} :where(${tags}):where(:not([class*="hui-"]))`
const reset = `
${SCOPE} {
  box-sizing: border-box;
  color: var(--hui-color-foreground-base-primary);
  font-family: var(--hui-font-body);
  font-size: 1rem;
  line-height: 1.5;
}
${plain}, ${plain}::before, ${plain}::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid var(--hui-color-border-base-secondary); }
${within("h1, h2, h3, h4, h5, h6")} { font-size: inherit; font-weight: inherit; line-height: inherit; }
${within("ol, ul, menu")} { list-style: none; }
${within("a")} { color: inherit; text-decoration: inherit; }
${within("img, svg, video, canvas")} { display: block; vertical-align: middle; }
${within("img, video")} { max-width: 100%; height: auto; }
${within("table")} { border-collapse: collapse; border-color: inherit; text-indent: 0; }
${within("button, input, select, textarea")} { background: transparent; color: inherit; font: inherit; border-radius: 0; }
${within("code, kbd, samp, pre")} { font-family: var(--hui-font-mono); font-size: 1em; }
${within("[hidden]:not([hidden='until-found'])")} { display: none !important; }
`
const alias = `${SCOPE} {\n${aliases.nodes.map((node) => node.type === "comment" ? "" : `${node.toString()};`).join("\n")}\n}
:where([data-theme="dark"], .dark) ${SCOPE} {\n${darkAliases.nodes.map((node) => node.type === "comment" ? "" : `${node.toString()};`).join("\n")}\n}`
const outside = root.nodes
  .filter((node) => node.type === "atrule" && (node.name === "property" || /keyframes$/.test(node.name)))
  .map((node) => node.toString()).join("\n")
const properties = contents("properties")

const banner = `/*! Honest UI ${pkg.version} | MIT License | honestui.com
 * Layout classes for the documentation examples, limited to ${SCOPE}. Not needed with Tailwind CSS. */\n`
const minify = (css) => banner + transform({ filename: "examples.css", code: Buffer.from(css), minify: true }).code.toString() + "\n"
const outputs = {
  "html.examples.css": minify(`@layer properties, theme, base, components, utilities;
@layer properties {\n${properties}\n}
@layer theme {\n${contents("theme")}\n}
@layer base {\n${alias}\n${reset}\n}
@layer utilities {\n${contents("utilities")}\n}
${outside}`),
  "html.examples.embed.css": minify(`${properties}\n${contents("theme")}\n${alias}\n${reset}\n${contents("utilities")}\n${outside}`),
}
const out = process.env.HUI_HTML_OUT ?? path.join(packageRoot, "dist")
await mkdir(out, { recursive: true })
for (const [file, css] of Object.entries(outputs)) await writeFile(path.join(out, file), css)
console.log(`Built ${Object.keys(outputs).join(" and ")} (${(outputs["html.examples.embed.css"].length / 1024).toFixed(1)} kB).`)

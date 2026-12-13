// Renders every icon, logo, and vector to a standalone SVG file, for use
// without React: as <img src>, as a CSS mask, pasted inline, or through
// <hui-icon>.
//
//   dist/svg/<kind>/<id>.svg    one file per asset, named by its metadata id
//   dist/svg/<kind>.json        [{ id, name, category, tags, variant, viewBox }]
//
// The files are what the React component renders with its default props
// (size 24, and stroke width 1 for icons), so both forms of an asset match.
import { build } from "esbuild"
import { mkdir, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { glob } from "tinyglobby"

const started = performance.now()
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const outputRoot = path.join(packageRoot, "dist", "svg")
const kinds = ["icons", "logos", "vectors"]

// The same files scripts/build-assets.mjs builds, in a fixed order.
const sources = (
  await glob(
    kinds.map((kind) => `src/assets/${kind}/*/*.tsx`),
    { cwd: packageRoot, ignore: ["src/assets/*/*/index.tsx"], expandDirectories: false }
  )
).sort()

// One bundle that exports every asset module, so the sources are compiled by
// esbuild and run as they are. It is written inside the package so that Node
// resolves `react` from it.
const bundlePath = path.join(packageRoot, "node_modules", ".cache", "honestui-svg", "assets.mjs")
await build({
  absWorkingDir: packageRoot,
  stdin: {
    contents: [
      ...sources.map((file, index) => `import * as m${index} from "./${file}"`),
      `export default [${sources.map((_, index) => `m${index}`).join(",")}]`,
    ].join("\n"),
    resolveDir: packageRoot,
    loader: "js",
  },
  outfile: bundlePath,
  bundle: true,
  format: "esm",
  platform: "node",
  target: "es2022",
  jsx: "automatic",
  external: ["react", "react/jsx-runtime"],
  logLevel: "warning",
})

process.env.NODE_ENV ??= "production"
const [{ createElement }, { renderToStaticMarkup }, { default: modules }] = await Promise.all([
  import("react"),
  import("react-dom/server"),
  import(`${pathToFileURL(bundlePath).href}?${Date.now()}`),
])

// A generated style sheet shares geometry between its named icon exports.
function* assetModules(kind) {
  for (const [index, file] of sources.entries()) {
    if (!file.startsWith(`src/assets/${kind}/`)) continue
    const asset = modules[index]
    if (kind === "icons" && file.endsWith("/variations.tsx")) {
      for (const key of Object.keys(asset).filter((name) => name.endsWith("Metadata"))) {
        yield { file, asset: { default: asset[key.slice(0, -8)], [key]: asset[key] } }
      }
    } else {
      yield { file, asset }
    }
  }
}

/**
 * Render one asset with its default props. `className` defaults to an empty
 * string in every component, which React would print as `class=""`; null
 * leaves the attribute out.
 */
function render(Component) {
  const markup = renderToStaticMarkup(createElement(Component, { className: null }))
  // React closes every element with an end tag. Elements with no content are
  // shorter self-closed. React escapes < and > in attribute values, so a tag
  // cannot end early.
  return markup.replace(/<([A-Za-z][\w:.-]*)((?:\s[^<>]*)?)><\/\1>/g, "<$1$2/>")
}

/**
 * Prefix every id in the file, and every reference to one, with `scope`.
 * Many assets name a clip path or gradient `clip0` or `a`; inlined in one
 * page, a reference would find the first element with that id in the whole
 * document, which may belong to another asset.
 */
function scopeIds(svg, scope) {
  const ids = new Set(Array.from(svg.matchAll(/\sid="([^"]+)"/g), (match) => match[1]))
  if (!ids.size) return svg
  const scoped = (id) => (ids.has(id) ? `${scope}-${id}` : id)
  return svg
    .replace(/(\sid=")([^"]+)(")/g, (_, before, id, after) => before + scoped(id) + after)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${scoped(id)})`)
    .replace(/(\s(?:xlink:)?href="#)([^"]+)(")/g, (_, before, id, after) => before + scoped(id) + after)
}

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
const problems = []
const report = []
await rm(outputRoot, { recursive: true, force: true })

for (const kind of kinds) {
  const entries = []
  // File names are compared without case: two ids that differ only in case
  // are one file on macOS and Windows.
  const seen = new Map()
  const scopes = new Map()
  for (const { file, asset } of assetModules(kind)) {
    const metadataKeys = Object.keys(asset).filter((key) => key.endsWith("Metadata"))
    const Component = asset.default
    if (!Component || metadataKeys.length !== 1) {
      problems.push(`${file}: expected a default export and one Metadata export`)
      continue
    }
    const { id, name, category, tags, variant, viewBox } = asset[metadataKeys[0]]
    if (typeof id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._+-]*$/.test(id)) {
      problems.push(`${file}: the id ${JSON.stringify(id)} is not a safe file name`)
      continue
    }
    const key = id.toLowerCase()
    if (seen.has(key)) {
      problems.push(`${kind}: the id "${id}" (${file}) collides with "${seen.get(key).id}" (${seen.get(key).file})`)
      continue
    }
    seen.set(key, { id, file })
    // The scope starts with the kind, so an icon and a logo with the same id
    // still get different element ids.
    const scope = `${kind[0]}-${id.replace(/[^A-Za-z0-9_-]/g, "_")}`
    if (scopes.has(scope)) {
      problems.push(`${kind}: "${id}" and "${scopes.get(scope)}" would share the element id prefix "${scope}"`)
      continue
    }
    scopes.set(scope, id)
    const svg = scopeIds(render(Component), scope)
    if (!svg.startsWith("<svg ") || !svg.includes(' xmlns="http://www.w3.org/2000/svg"')) {
      problems.push(`${file}: the render is not a standalone <svg>`)
      continue
    }
    entries.push({ id, name, category, tags: [...(tags ?? [])], variant, viewBox, svg })
  }
  entries.sort(byId)

  await mkdir(path.join(outputRoot, kind), { recursive: true })
  for (let index = 0; index < entries.length; index += 200) {
    await Promise.all(
      entries.slice(index, index + 200).map((entry) => writeFile(path.join(outputRoot, kind, `${entry.id}.svg`), entry.svg))
    )
  }
  const catalog = JSON.stringify(entries.map(({ svg: _svg, ...metadata }) => metadata))
  await writeFile(path.join(outputRoot, `${kind}.json`), catalog)
  report.push({
    kind,
    count: entries.length,
    bytes: entries.reduce((total, entry) => total + Buffer.byteLength(entry.svg), 0),
    index: Buffer.byteLength(catalog),
  })
}

if (problems.length) {
  await rm(outputRoot, { recursive: true, force: true })
  throw new Error(`The SVG files were not built:\n${problems.map((line) => `  - ${line}`).join("\n")}`)
}

const size = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`
for (const { kind, count, bytes, index } of report) {
  console.log(
    `${kind.padEnd(8)}${String(count).padStart(5)} files  ${String(bytes).padStart(9)} bytes (${size(bytes)})  index ${index} bytes`
  )
}
const total = report.reduce((sum, { bytes, index }) => sum + bytes + index, 0)
const count = report.reduce((sum, entry) => sum + entry.count, 0)
console.log(
  `Built ${count} SVG files in dist/svg: ${total} bytes (${size(total)}) in ${((performance.now() - started) / 1000).toFixed(1)}s.`
)

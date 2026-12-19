import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { promisify } from "node:util"
import { fileURLToPath } from "node:url"
import { build } from "esbuild"
import { glob } from "tinyglobby"

const execFileAsync = promisify(execFile)
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const listenersBeforeImport = {
  SIGINT: process.listenerCount("SIGINT"),
  SIGTERM: process.listenerCount("SIGTERM"),
}

const [root, icons, logos, vectors, charts, shaders] = await Promise.all([
  import("honestui"),
  import("honestui/icons"),
  import("honestui/logos"),
  import("honestui/vectors"),
  import("honestui/charts"),
  import("honestui/shaders"),
])

assert.equal(process.listenerCount("SIGINT"), listenersBeforeImport.SIGINT)
assert.equal(process.listenerCount("SIGTERM"), listenersBeforeImport.SIGTERM)
assert.equal(typeof root.getRegistry, "function")
assert.equal(typeof root.getRegistryItems, "function")
assert.ok(icons.Search, "honestui/icons must export Search")
assert.ok(logos.Vercel, "honestui/logos must export Vercel")
assert.ok(vectors.Abstract1Shapes, "honestui/vectors must export Abstract1Shapes")
assert.ok(charts.BarChart, "honestui/charts must export BarChart")
assert.ok(shaders.LightRays, "honestui/shaders must export LightRays")
assert.deepEqual(Object.keys(shaders).sort(), [
  "AiGlowBorder",
  "Ascii",
  "AudioOrb",
  "Aurora",
  "ChromaticImage",
  "ContourLines",
  "Dissolve",
  "DitherShader",
  "DitherWave",
  "DotGrid",
  "DottedGlobe",
  "Fluid",
  "FlutedGlass",
  "GradientBlinds",
  "Grainient",
  "Guilloche",
  "Halftone",
  "IridescentFoil",
  "IsoBlocks",
  "LightRays",
  "LineWaves",
  "LiquidGlass",
  "LiquidMetal",
  "MagnetField",
  "MeshGradient",
  "Metaballs",
  "PerspectiveGrid",
  "Pixelate",
  "PulsingBorder",
  "ReactionDiffusion",
  "Ripple",
  "ShimmerText",
  "SignalGrid",
  "Silk",
  "SmokeRing",
  "Truchet",
  "Voronoi",
  "Warp",
  "Water",
  "createLiquidGlassMap",
  "defaultAudioOrbLabels",
])

const [elements, tabs, chartEmbed, shaderEmbed, toastPanel] = await Promise.all([
  import("honestui/elements"),
  import("honestui/elements/tabs"),
  import("honestui/elements/charts"),
  import("honestui/elements/shaders"),
  import("honestui/elements/toast-panel"),
])
assert.equal(typeof elements.toast, "function")
assert.equal(typeof elements.HuiCheckbox, "function")
assert.equal(typeof tabs.HuiTabs, "function")
assert.equal(typeof chartEmbed.HuiChart, "function")
assert.equal(typeof shaderEmbed.HuiShader, "function")
assert.equal(typeof (await import("honestui/elements/catalog")).HuiCatalog, "function")
// Consumers import the registration module for its side effects alone.
const registration = await build({
  stdin: { contents: 'import "honestui/elements/catalog"', resolveDir: packageRoot },
  bundle: true, write: false, format: "esm", external: ["./chunks/*"],
})
assert.match(registration.outputFiles[0].text, /hui-catalog/)
const types = JSON.parse(await readFile(new URL(import.meta.resolve("honestui/catalog.json")), "utf8"))
for (const type of ["ui/button#Button", "product/data-grid#DataGrid", "animated/action-swap#ActionSwapButton",
  "ai/approval-card#ApprovalCard", "generative/renderer", "generative/chat", "block/auth-sign-in",
  "block/hero-centered-product", "screen/analytics-dashboard"]) assert.ok(types.includes(type), type)
assert.match(await readFile(new URL(import.meta.resolve("honestui/catalog.css")), "utf8"), /hui-catalog/)
assert.equal(typeof toastPanel.HuiToastPanel.prototype.ready, "function")
const toastCss = await readFile(new URL(import.meta.resolve("honestui/toast-panel.css")), "utf8")
assert.match(toastCss, /data-gooey-toast/)
assert.match(toastCss, /toast-viewport/)
for (const entry of ["html.css", "html.embed.min.css", "html.core.css"]) {
  const css = await readFile(new URL(import.meta.resolve(`honestui/${entry}`)), "utf8")
  assert.match(css, /\.hui-button/)
}
for (const entry of ["html.examples.css", "html.examples.embed.css"]) {
  const css = await readFile(new URL(import.meta.resolve(`honestui/${entry}`)), "utf8")
  assert.match(css, /\.hui-example \.flex/)
}
const svg = await readFile(new URL(import.meta.resolve("honestui/svg/icons/search.svg")), "utf8")
assert.match(svg, /^<svg\b/)
const starters = await readFile(new URL(import.meta.resolve("honestui/html-starters/index.html")), "utf8")
assert.match(starters, /<hui-tabs/)
const catalog = JSON.parse(await readFile(new URL(import.meta.resolve("honestui/html-api/elements.json")), "utf8"))
assert.ok(catalog.elements.some(element => element.tag === "hui-tabs"))

const [ai, promptBar, prose, syntax, syntaxReact, genui, genuiChat, genuiServer] = await Promise.all([
  import("honestui/ai"), import("honestui/ai/prompt-bar"), import("honestui/prose"),
  import("honestui/syntax"), import("honestui/syntax/react"), import("honestui/genui"),
  import("honestui/genui/chat"), import("honestui/genui/server"),
])
assert.equal(typeof ai.PromptBar, "function")
assert.equal(typeof promptBar.PromptBar, "function")
assert.equal(typeof prose.repairMarkdown, "function")
assert.equal(typeof prose.proseTailwind, "string")
assert.equal(typeof syntaxReact.SyntaxCode, "function")
assert.equal(typeof genui.Renderer, "function")
assert.ok(genui.honestLibrary)
assert.equal(typeof genui.IntelligentUI, "function")
assert.equal(typeof genui.IntelligentResponse, "function")
assert.equal(typeof genuiServer.compileIntelligentStream, "function")
assert.equal(typeof genuiServer.generateIntelligentPrompt, "function")
const runtime = await import("honestui/genui/runtime")
assert.equal(runtime.createIntelligentRuntime, genui.createIntelligentRuntime)
assert.equal(runtime.splitReply("Hello", false)[0].kind, "markdown")
const vm = await runtime.createIntelligentRuntime()
try {
  const program = genuiServer.compileIntelligentUI('const [n, setN] = useState(1)\n<button onClick={() => setN(n + 1)}>Add</button>')
  const view = vm.update(program)
  assert.equal(vm.dispatch(view.root.children[0].click).state.n, 2)
} finally { vm.dispose() }
assert.equal(typeof genuiChat.GenerativeChat, "function")
assert.equal(typeof genuiServer.createParser, "function")
assert.ok(genuiServer.honestChatSpec.schema)
const highlighter = syntax.createHighlighter()
try {
  const result = await highlighter.highlight("const answer = 42", { language: "javascript" })
  assert.ok(result.lines.flat().some(token => token.role !== "plain"))
} finally { highlighter.dispose() }
for (const entry of ["ai.js", "genui.js", "genui-chat.js", "syntax-react.js", "ai/prompt-bar.js"]) {
  assert.match(await readFile(path.join(packageRoot, "dist", entry), "utf8"), /^"use client";/)
}
for (const entry of ["syntax.js", "genui-runtime.js", "genui-server.js", "genui-server-openai.js", "genui-server-vercel.js"]) {
  assert.doesNotMatch(await readFile(path.join(packageRoot, "dist", entry), "utf8"), /^"use client";/)
}
for (const stylesheet of ["ai", "prose", "syntax", "theme"]) {
  assert.ok((await readFile(path.join(packageRoot, "dist", `${stylesheet}.css`), "utf8")).length > 100)
}
const { mathPlugins } = await import("honestui/ai/markdown-math")
const { createElement } = await import("react")
const { renderToStaticMarkup } = await import("react-dom/server")
const mathMarkup = renderToStaticMarkup(createElement(ai.Markdown, { ...mathPlugins, children: "$$x^2 + y^2 = z^2$$" }))
assert.match(mathMarkup, /class="katex"/)
assert.doesNotMatch(mathMarkup, /katex-error/)
const [bundledPrompt] = await root.getRegistryItems(["prompt-bar"])
assert.equal(bundledPrompt.files[0].target, "components/ai/prompt-bar.tsx")

for (const [catalogName, catalog] of [
  ["icons", icons.allIcons],
  ["logos", logos.allLogos],
  ["vectors", vectors.allVectors],
]) {
  for (const [categoryName, entries] of Object.entries(catalog)) {
    for (const [exportName, entry] of Object.entries(entries)) {
      // Two copies in one React tree must never resolve a paint server or
      // clip path from the other copy, even when the first copy is hidden.
      const instance = createElement(entry.Component)
      const markup = renderToStaticMarkup(createElement("div", null, instance, instance))
      const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])
      const unique = new Set(ids)
      assert.equal(ids.length, unique.size, `${exportName} has duplicate SVG ids`)
      for (const match of markup.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/gi)) {
        assert.ok(unique.has(match[1] ?? match[2]), `${exportName} has a broken SVG reference: ${match[0]}`)
      }
      assert.equal(
        typeof entry.metadata.variant,
        "string",
        `${catalogName}/${categoryName}/${exportName} must define a metadata variant`
      )
    }
  }
}

// Several styles of one icon can live in different historical categories.
const iconStyles = new Map()
for (const group of Object.values(icons.allIcons)) {
  for (const [name, { Component, metadata }] of Object.entries(group)) {
    const { baseId, variant } = metadata
    assert.equal(icons[name], Component, `Missing public export: ${name}`)
    assert.equal(icons[`${name}Metadata`], metadata, `Missing metadata: ${name}`)
    if (!iconStyles.has(baseId)) iconStyles.set(baseId, new Set())
    const styles = iconStyles.get(baseId)
    assert(!styles.has(variant), `Duplicate ${baseId}/${variant}`)
    styles.add(variant)
  }
}
const required = new Set(["default", "rounded", "filled", "doodle", "sharp", "duotone", "pixel", "broken", "bubble", "stencil"])
for (const [id, styles] of iconStyles) {
  assert.deepEqual(styles, required, `${id}: run node scripts/generate-icon-variations.mjs from the repo root`)
}

// One asset must not bring its whole set into a consumer's bundle.
for (const [entry, name] of [["icons", "Search"], ["icons", "ActivityPixel"], ["logos", "Vercel"], ["vectors", "Abstract1Shapes"]]) {
  const { metafile } = await build({
    stdin: {
      contents: `import { ${name} } from "honestui/${entry}"\nconsole.log(${name})`,
      resolveDir: packageRoot,
    },
    bundle: true,
    format: "esm",
    packages: "bundle",
    external: ["react", "react/jsx-runtime"],
    tsconfigRaw: "{}",
    metafile: true,
    write: false,
  })
  const [{ bytes, inputs }] = Object.values(metafile.outputs)
  assert.ok(
    bytes > 0 && bytes < 20_000,
    `Importing ${name} from honestui/${entry} bundles ${bytes} bytes from ${Object.keys(inputs).length} modules`
  )
}

const catalogSources = await glob("src/assets/{icons,logos,vectors}/**/*.tsx", {
  expandDirectories: false,
  absolute: true,
  cwd: packageRoot,
})
for (const sourcePath of catalogSources) {
  const source = await readFile(sourcePath, "utf8")
  assert.doesNotMatch(
    source,
    /^['"]use client['"];?$/m,
    `${path.relative(packageRoot, sourcePath)} must remain server-readable`
  )
}

const chartsCss = await readFile(new URL("../dist/charts.css", import.meta.url), "utf8")
assert.match(chartsCss, /\.animate-spin/)
assert.match(chartsCss, /\.focus-visible\\:outline-2/)

const densityCss = await readFile(new URL("../dist/density.css", import.meta.url), "utf8")
assert.match(densityCss, /\[data-density="compact"\]/)
assert.match(densityCss, /@custom-variant density-compact/)

const { stdout: help } = await execFileAsync(
  process.execPath,
  [new URL("../dist/index.js", import.meta.url).pathname, "--help"],
  { encoding: "utf8" }
)
assert.match(help, /add \[options\]/)
assert.doesNotMatch(help, /\beject\b/)

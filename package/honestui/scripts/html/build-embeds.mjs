import { build } from "esbuild"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import tailwindcss from "@tailwindcss/postcss"
import postcss from "postcss"
import { gzipSync } from "node:zlib"
import { packageRoot } from "./model.mjs"
import { catalog } from "./catalog.mjs"

const { plugin, types } = await catalog()
const outdir = path.join(process.env.HUI_HTML_OUT ?? path.join(packageRoot, "dist"), "embeds")
await rm(outdir, { recursive: true, force: true })
const { outputFiles } = await build({
  absWorkingDir: packageRoot,
  plugins: [plugin],
  alias: {
    "@/lib/utils": "./html/lib/utils.ts",
    react: "react", "react-dom": "react-dom",
    "next/link": "./html/lib/link.ts",
    "next/image": "./html/lib/image.tsx",
    "next/font/google": "./html/lib/fonts.ts",
  },
  entryPoints: {
    catalog: "src/embeds/catalog.ts",
    charts: "src/embeds/chart.tsx",
    shaders: "src/embeds/shader.tsx",
    "calendar-picker": "src/embeds/calendar-picker.tsx",
    "color-picker-panel": "src/embeds/color-picker-panel.tsx",
    "kanban-list": "src/embeds/kanban-list.tsx",
    "toast-panel": "src/embeds/toast-panel.tsx",
  },
  outdir,
  chunkNames: "chunks/[name]-[hash]",
  // Stylesheets for standalone embeds are compiled below.
  loader: { ".css": "empty", ".webp": "dataurl", ".png": "dataurl", ".jpg": "dataurl" },
  bundle: true,
  splitting: true,
  minify: true,
  write: false,
  format: "esm",
  platform: "browser",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
})

// The catalog is served as static ESM. esbuild preserves the URL relative to
// the Emscripten chunk, so ship its WASM asset at that same relative path.
const quickJS = new URL(import.meta.resolve("@jitl/quickjs-wasmfile-release-sync/wasm"))
outputFiles.push(
  { path: path.join(outdir, "chunks", "emscripten-module.wasm"), contents: await readFile(quickJS) },
  { path: path.join(outdir, "chunks", "emscripten-module.LICENSE.txt"), contents: await readFile(new URL("../LICENSE", quickJS)) },
)
let raw = 0
let compressed = 0
for (const { path: file, contents } of outputFiles) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, contents)
  raw += contents.byteLength
  compressed += gzipSync(contents).byteLength
}
for (const name of ["catalog", "calendar-picker", "color-picker-panel", "shaders", "toast-panel"]) {
  const stylesheet = path.join(packageRoot, `src/${name}.css`)
  const css = await postcss([tailwindcss()]).process(await readFile(stylesheet, "utf8"), { from: stylesheet, map: false })
  if (name === "catalog") {
    // Keep preflight and utilities local, including Base UI's portaled popups.
    const scope = "hui-catalog, [data-base-ui-portal]"
    for (const layer of [...css.root.nodes]) {
      if (layer.type !== "atrule" || layer.name !== "layer" || !layer.nodes || !["base", "utilities"].includes(layer.params)) continue
      const scoped = postcss.atRule({ name: "scope", params: `(${scope})` })
      for (const rule of [...layer.nodes]) {
        if (rule.name !== "keyframes") scoped.append(rule)
      }
      layer.append(scoped)
    }
    const theme = postcss.parse(await readFile(path.resolve(packageRoot, "../../styles/site.css"), "utf8"))
    for (const rule of theme.nodes) {
      if (rule.type === "rule" && rule.selector.includes("[data-theme=")) {
        rule.selector = rule.selector.startsWith(":root") ? scope : `[data-theme="dark"] :is(${scope})`
        css.root.prepend(rule)
      }
    }
  }
  await writeFile(path.join(outdir, `${name}.css`), css.root.toString())
}

await writeFile(path.join(outdir, "catalog.json"), JSON.stringify(types, null, 2))
console.log(`Built ${outputFiles.length} embed files (${raw} bytes, ${compressed} bytes gzip).`)

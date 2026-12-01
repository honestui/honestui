import { build } from "esbuild"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import tailwindcss from "@tailwindcss/postcss"
import postcss from "postcss"
import { gzipSync } from "node:zlib"
import { packageRoot } from "./model.mjs"

const outdir = path.join(process.env.HUI_HTML_OUT ?? path.join(packageRoot, "dist"), "embeds")
await rm(outdir, { recursive: true, force: true })
const { outputFiles } = await build({
  absWorkingDir: packageRoot,
  alias: { "@/lib/utils": "./html/lib/utils.ts" },
  entryPoints: {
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
  loader: { ".css": "empty" },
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

let raw = 0
let compressed = 0
for (const { path: file, contents } of outputFiles) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, contents)
  raw += contents.byteLength
  compressed += gzipSync(contents).byteLength
}
for (const name of ["calendar-picker", "color-picker-panel", "shaders", "toast-panel"]) {
  const stylesheet = path.join(packageRoot, `src/${name}.css`)
  const css = await postcss([tailwindcss()]).process(await readFile(stylesheet, "utf8"), { from: stylesheet, map: false })
  await writeFile(path.join(outdir, `${name}.css`), css.css)
}

console.log(`Built ${outputFiles.length} embed files (${raw} bytes, ${compressed} bytes gzip).`)

// Builds the custom elements.
//
//   dist/elements.js           every element, as one ES module
//   dist/elements/<name>.js    one element each, sharing a core chunk
//   dist/elements.global.js    every element, minified, for a plain <script>
import { build } from "esbuild"
import { readdir, rm } from "node:fs/promises"
import path from "node:path"
import { packageRoot } from "./model.mjs"

const sourceRoot = path.join(packageRoot, "src", "elements")
const modules = (await readdir(sourceRoot)).filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
const shared = { absWorkingDir: packageRoot, bundle: true, target: "es2022", platform: "browser", logLevel: "warning" }

await rm(path.join(packageRoot, "dist", "elements"), { recursive: true, force: true })
await Promise.all([
  build({ ...shared, entryPoints: { elements: "src/elements.ts" }, outdir: "dist", format: "esm", sourcemap: true }),
  build({
    ...shared,
    entryPoints: Object.fromEntries(modules.map((file) => [file.slice(0, -3), `src/elements/${file}`])),
    outdir: "dist/elements",
    format: "esm",
    splitting: true,
    chunkNames: "shared-[hash]",
    sourcemap: true,
  }),
  build({
    ...shared,
    entryPoints: { "elements.global": "src/elements.ts" },
    outdir: "dist",
    format: "iife",
    logOverride: { "empty-import-meta": "silent" },
    globalName: "HonestUI",
    minify: true,
  }),
])
console.log(`Built ${modules.length} element modules.`)

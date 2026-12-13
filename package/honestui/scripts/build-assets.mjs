// Icons, logos, and vectors ship as one module per asset. In a single file,
// every asset's `displayName` assignment keeps it in the consumer's bundle, so
// one imported icon would bring the whole set with it.
import { build } from "esbuild"
import { access, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { glob } from "tinyglobby"

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const kinds = ["icons", "logos", "vectors"]
const assets = await glob(
  kinds.flatMap((kind) => [`src/assets/${kind}/*.tsx`, `src/assets/${kind}/*/*.tsx`]),
  { cwd: packageRoot, ignore: ["src/assets/*/*/index.tsx"], expandDirectories: false }
)

const options = {
  absWorkingDir: packageRoot,
  outdir: "dist",
  outbase: "src",
  bundle: false,
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  metafile: true,
}

// Whitespace minification strips the pure annotations that let consumers
// drop every unused drawing from a shared variation module.
const shared = assets.filter((file) => file.endsWith("/variations.tsx"))
const standalone = assets.filter((file) => !file.endsWith("/variations.tsx"))
const builds = await Promise.all([
  build({ ...options, entryPoints: [...standalone, ...kinds.map((kind) => `src/${kind}.ts`)], minifyWhitespace: true }),
  build({ ...options, entryPoints: shared }),
])

// Node resolves ESM by full path, so relative specifiers need an extension.
const outputs = builds.flatMap(({ metafile }) => Object.keys(metafile.outputs).map((file) => path.join(packageRoot, file)))
for (let index = 0; index < outputs.length; index += 200) {
  await Promise.all(
    outputs.slice(index, index + 200).map(async (file) => {
      const source = await readFile(file, "utf8")
      const specifiers = new Set()
      const resolved = source.replace(/(\bfrom\s*)"(\.{1,2}\/[^"]+)"/g, (_, from, specifier) => {
        specifiers.add(`${specifier}.js`)
        return `${from}"${specifier}.js"`
      })
      if (!specifiers.size) return
      await Promise.all([...specifiers].map((specifier) => access(path.resolve(path.dirname(file), specifier))))
      await writeFile(file, resolved)
    })
  )
}
console.log(`Built ${assets.length} asset modules.`)

import { build } from "esbuild"
import { readFile } from "node:fs/promises"
import { glob } from "tinyglobby"
import path from "node:path"
import { packageRoot } from "./model.mjs"

const root = path.resolve(packageRoot, "../..")
const read = file => readFile(path.join(root, file), "utf8")

// Resolve demos through the same indexes used by ComponentPreview. Importing
// the indexes themselves would eagerly execute every demo on the page.
export async function catalog() {
  const entries = new Map()
  function add(id, file, symbol) {
    if (entries.has(id)) throw Error(`Duplicate catalog entry: ${id}`)
    entries.set(id, { file, symbol })
  }
  const demos = new Set()
  for (const file of await glob("content/docs/{ai,animated,product}/**/*.mdx", { cwd: root })) {
    for (const [, name] of (await read(file)).matchAll(/<ComponentPreview\b[\s\S]*?name="([^"]+)"/g)) demos.add(name)
  }
  for (const file of ["registry/__index__.tsx", "registry/animated-index.tsx", "registry/honest-ai/index.tsx"]) {
    const source = await read(file)
    const imports = new Map()
    for (const [, clause, target] of source.matchAll(/^import (\w+|\{\s*\w+\s+as\s+\w+\s*\}) from "([^"]+)"/gm)) {
      const names = clause.match(/\w+/g)
      imports.set(names.at(-1), [path.join(path.dirname(file), target), names.length === 1 ? "default" : names[0]])
    }
    for (const [, name, local] of source.matchAll(/"([^"]+)":\s*\{\s*component:\s*(\w+)/g)) {
      if (demos.delete(name)) add("demo/" + name, ...imports.get(local))
    }
  }
  if (demos.size) throw Error("Unresolved demos: " + [...demos].join(", "))

  // Use emitted exports so erased TypeScript types never become element types.
  const files = []
  for (const pattern of [
    "registry/default/{animated,ui}/*.tsx", "registry/default/product/*/*.tsx",
    "registry/default/{marketing,saas}/blocks/*.tsx", "registry/default/marketing/{foundation,scenes}/*.tsx",
    "registry/honest-ai/ai/*.tsx", "registry/honest-ai/generative/{chat,index,task-list,user-message}.ts*",
    "components/examples/*/index.tsx",
  ]) {
    for (const file of await glob(pattern, { cwd: root })) files.push(file)
  }
  const { metafile } = await build({ absWorkingDir: root, entryPoints: files.sort(), outdir: "out", write: false, metafile: true, format: "esm" })
  for (const { entryPoint: file, exports } of Object.values(metafile.outputs)) {
    const [, group, family, folder] = file.split("/")
    const slug = path.parse(file).name
    for (const symbol of exports.filter(name => /^[A-Z]/.test(name) && !/^[A-Z_]{2,}$|ControllerContext$|^MapServicesContext$/.test(name))) {
      if (group === "examples") add("screen/" + family, file, symbol)
      else if (folder === "blocks") add("block/" + slug, file, symbol)
      else add(family + "/" + slug + "#" + symbol, file, symbol)
    }
  }
  add("generative/chat", "scripts/docs-examples/catalog-chat.tsx", "CatalogChat")
  add("generative/renderer", "scripts/docs-examples/catalog-renderer.tsx", "CatalogRenderer")
  entries.set("demo/prose-demo", { file: "scripts/docs-examples/catalog-prose.tsx", symbol: "CatalogProse" })
  const loaders = [...entries].sort(([a], [b]) => a.localeCompare(b)).map(([id, { file, symbol }]) =>
    `${JSON.stringify(id)}: () => import("./${file}").then(m => m.${symbol})`)
  return {
    types: [...entries.keys()].sort(),
    plugin: {
      name: "honestui-catalog",
      setup(builder) {
        // Generated replies can request any icon by name. Bundle that dynamic
        // namespace separately so named imports in ordinary demos tree-shake.
        builder.onResolve({ filter: /^honestui\/icons$/ }, ({ kind }) =>
          kind === "dynamic-import" ? { path: "named-icons", namespace: "icons" } : undefined)
        builder.onLoad({ filter: /.*/, namespace: "icons" }, async () => {
          const { outputFiles } = await build({
            absWorkingDir: packageRoot, entryPoints: ["src/icons.ts"], bundle: true,
            format: "esm", external: ["react"], minify: true, write: false,
          })
          return { contents: outputFiles[0].contents, resolveDir: packageRoot }
        })
        // These demos use the site's public directory. Bundle each local image
        // with its lazy module so CDN and bundler consumers need no asset root.
        builder.onLoad({ filter: /\/(registry|components)\/.*\.tsx$/ }, async ({ path: file }) => {
          if (file.startsWith(packageRoot) || !file.startsWith(root)) return
          let source = await readFile(file, "utf8")
          const images = /"\/(marketing\/[\w-]+\.webp|examples\/[\w-]+\.png|ohio-stadium\.jpg)"/g
          const covers = /`\/(examples\/[\w-]+)\/\$\{([^}]+)\}\.webp`/g
          const imports = new Map()
          function asset(name) {
            if (!imports.has(name)) imports.set(name, `catalogImage${imports.size}`)
            return imports.get(name)
          }
          source = source.replace(images, (match, name, offset) => {
            const variable = asset(name)
            return source.slice(offset - 4, offset) === "src=" ? `{${variable}}` : variable
          })
          for (const [match, dir, key] of source.matchAll(covers)) {
            const paths = []
            for (const name of await glob(`public/${dir}/*.webp`, { cwd: root })) {
              paths.push(`${JSON.stringify(path.basename(name, ".webp"))}: ${asset(name.slice(7))}`)
            }
            if (!paths.length) throw Error(`Missing images for ${match}`)
            source = source.replace(match, `({${paths.join(",")}})[${key}]`)
          }
          if (!imports.size) return
          const header = [...imports].map(([name, id]) => `import ${id} from "${path.join(root, "public", name)}"`)
          return { contents: header.join("\n") + "\n" + source, loader: "tsx" }
        })
        builder.onResolve({ filter: /^honestui-catalog-loaders$/ }, () => ({ path: "loaders", namespace: "catalog" }))
        builder.onLoad({ filter: /.*/, namespace: "catalog" }, () => ({
          contents: `export const loaders = {\n${loaders.join(",\n")}\n}`,
          resolveDir: root,
        }))
      },
    },
  }
}

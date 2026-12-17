import { readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

// TypeScript preserves the repository's @/ imports in declaration files. An
// application importing honestui/charts must not need the same tsconfig paths.
const registry = fileURLToPath(new URL("../dist/registry/default/", import.meta.url))
for (const [folder, prefix] of [
  ["charts", "../ui/charts/"],
  ["ui/charts", "./"],
]) {
  const dir = path.join(registry, folder)
  for (const file of await readdir(dir)) {
    if (!file.endsWith(".d.ts")) continue
    const filename = path.join(dir, file)
    const source = await readFile(filename, "utf8")
    const resolved = source.replace(/(["'])@\/registry\/default\/ui\/charts\//g, "$1" + prefix)
    if (resolved !== source) await writeFile(filename, resolved)
  }
}

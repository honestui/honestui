// Build a private copy of the stylesheet and of some elements, for working on
// one group of elements without touching dist/html.css, dist/elements.js, or
// html/generated. Output goes to dist/dev/<group>/.
//
//   node scripts/html/dev.mjs overlays tooltip sheet        css + js
//   node scripts/html/dev.mjs overlays tooltip sheet --js   js only (fast)
//   node scripts/html/dev.mjs overlays --css                css only
//   add --parity to check the stylesheet against React after building it
import { spawnSync } from "node:child_process"
import { build } from "esbuild"
import { mkdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const args = process.argv.slice(2)
const flags = new Set(args.filter((arg) => arg.startsWith("--")))
const [group, ...modules] = args.filter((arg) => !arg.startsWith("--"))
if (!group) throw new Error("Usage: node scripts/html/dev.mjs <group> [element modules...] [--js|--css] [--parity]")

const outputRoot = path.join(packageRoot, "dist", "dev", group)
await mkdir(outputRoot, { recursive: true })
const env = {
  ...process.env,
  HUI_HTML_CACHE: path.join(packageRoot, "node_modules", ".cache", `honestui-html-dev-${group}`),
  HUI_HTML_OUT: outputRoot,
}
const run = (script, ...scriptArgs) => {
  const { status } = spawnSync(process.execPath, [path.join(packageRoot, "scripts", "html", script), ...scriptArgs], {
    cwd: packageRoot,
    env,
    stdio: ["inherit", script === "capture.mjs" ? "ignore" : "inherit", "inherit"],
  })
  if (status !== 0) process.exit(status ?? 1)
}

if (!flags.has("--js")) {
  run("capture.mjs")
  run("build-css.mjs", "--quiet")
  if (flags.has("--parity")) run("verify-parity.mjs")
}
if (!flags.has("--css")) {
  await build({
    absWorkingDir: packageRoot,
    stdin: {
      contents: modules.map((name) => `import "./src/elements/${name}"`).join("\n"),
      resolveDir: packageRoot,
      loader: "ts",
    },
    outfile: path.join(outputRoot, "elements.js"),
    bundle: true,
    format: "esm",
    target: "es2022",
    platform: "browser",
    sourcemap: "inline",
    logLevel: "warning",
  })
  console.log(`Built dist/dev/${group}/elements.js with ${modules.join(", ") || "no modules"}.`)
}

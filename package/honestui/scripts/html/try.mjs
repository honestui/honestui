// Capture, build, and check a few fixtures in a scratch folder, without
// touching html/generated or dist. Use it while writing a fixture.
//
//   node scripts/html/try.mjs button card
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import path from "node:path"
import { fileURLToPath } from "node:url"

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const names = process.argv.slice(2).filter((arg) => !arg.startsWith("--"))
if (!names.length) throw new Error("Name the fixtures to try, such as: npm run html:try -- button")

const key = createHash("sha1").update(names.join(",")).digest("hex").slice(0, 10)
const env = {
  ...process.env,
  HUI_HTML_CACHE: path.join(packageRoot, "node_modules", ".cache", `honestui-html-try-${key}`),
}
const quiet = process.argv.includes("--quiet")
const steps = [
  ["capture.mjs", ...names],
  ["build-css.mjs", ...(quiet ? ["--quiet"] : [])],
  ["verify-parity.mjs"],
]
for (const [script, ...args] of steps) {
  const { status } = spawnSync(process.execPath, [path.join(packageRoot, "scripts", "html", script), ...args], {
    cwd: packageRoot,
    env,
    stdio: script === "capture.mjs" && quiet ? ["inherit", "ignore", "inherit"] : "inherit",
  })
  if (status !== 0) process.exit(status ?? 1)
}

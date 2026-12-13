// Renders every fixture in html/fixtures and records the classes React puts
// on each part, for every combination of the props that change them. The
// result, html/generated/components.json, is what the stylesheet is built
// from.
//
//   node scripts/html/capture.mjs            write the generated files
//   node scripts/html/capture.mjs --check    fail if they are out of date
//   node scripts/html/capture.mjs button     capture some fixtures only
import { build } from "esbuild"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { glob } from "tinyglobby"
import { installDom } from "./environment.mjs"
import { cacheRoot, isolated, packageRoot } from "./model.mjs"

const generatedRoot = path.join(packageRoot, "html", "generated")
const args = process.argv.slice(2)
const check = args.includes("--check")
const only = args.filter((arg) => !arg.startsWith("--"))

// A component with more combinations than this needs its fixture split into
// groups, so one prop is not rendered against every other.
const MAX_COMBINATIONS = 400
// Parity pages compare every combination up to this many, then one prop at a
// time.
const MAX_PARITY_COMBINATIONS = 48

const fixtureFiles = (await glob("html/fixtures/*.tsx", { cwd: packageRoot })).sort()
const selected = only.length
  ? fixtureFiles.filter((file) => only.includes(path.basename(file, ".tsx")))
  : fixtureFiles
if (!selected.length) throw new Error("No fixtures matched.")

await mkdir(cacheRoot, { recursive: true })
const bundlePath = path.join(cacheRoot, "fixtures.mjs")
await build({
  absWorkingDir: packageRoot,
  stdin: {
    contents: selected
      .map((file, index) => `export { default as f${index} } from "./${file}"`)
      .join("\n"),
    resolveDir: packageRoot,
    loader: "ts",
  },
  outfile: bundlePath,
  bundle: true,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  alias: {
    "@/lib/utils": "./html/lib/utils.ts",
    "@/registry": "./registry",
    "honestui/icons": "./src/icons.ts",
  },
  logLevel: "warning",
})

installDom()
const consoleErrors = new Set()
const originalError = console.error
console.error = (...values) => consoleErrors.add(values.map(String).join(" ").split("\n")[0])

const React = await import("react")
const { createRoot } = await import("react-dom/client")
const { act } = React
const fixtures = Object.values(await import(`${pathToFileURL(bundlePath).href}?${Date.now()}`))

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"])
const GENERATED_ID = /^(?:base-ui-)?_r_|^base-ui-/
const ID_REFERENCES = new Set(["aria-controls", "aria-labelledby", "aria-describedby", "aria-owns", "aria-activedescendant", "for", "form"])

function normalizeAxis(name, axis) {
  const options = Array.isArray(axis) ? { values: axis } : axis
  return {
    name,
    values: [...options.values],
    on: options.on,
    attr: options.attr ?? `data-${name}`,
    modifier: options.modifier !== false,
    // The word used in modifier classes, when the axis name is not it.
    ...(typeof options.modifier === "string" ? { label: options.modifier } : {}),
  }
}

function combinations(axes) {
  let result = [{}]
  for (const axis of axes) {
    result = result.flatMap((combo) => axis.values.map((value) => ({ ...combo, [axis.name]: value })))
  }
  return result
}

function classList(element) {
  return (element.getAttribute("class") ?? "").split(/\s+/).filter(Boolean)
}

function describe(element) {
  const trail = []
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    const slot = node.getAttribute("data-slot")
    trail.unshift(node.tagName.toLowerCase() + (slot ? `[data-slot=${slot}]` : ""))
  }
  return trail.slice(-4).join(" > ")
}

/** Find the part name and role of every element in the current render. */
function identify(group, fixtureName) {
  const info = new Map()
  const ignore = (group.ignore ?? []).join(", ")
  const named = Object.entries(group.parts ?? {})
  const problems = []
  for (const element of document.body.querySelectorAll("*")) {
    if (ignore && element.closest(ignore)) {
      info.set(element, { ignored: true })
      continue
    }
    const use = element.getAttribute("data-hui-use")
    if (use) {
      info.set(element, { use })
      continue
    }
    const match = named.find(([selector]) => element.matches(selector))
    const name = match ? match[1] : element.getAttribute("data-slot")
    const classes = classList(element)
    if (!name) {
      if (classes.length) problems.push(`${fixtureName}: unnamed element with classes: ${describe(element)}`)
      continue
    }
    info.set(element, {
      name,
      classes,
      slot: element.getAttribute("data-slot"),
      marked: element.hasAttribute("data-hui"),
    })
  }
  return { info, problems }
}

function escapeText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function escapeAttribute(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")
}

/**
 * Serialize the render. `truth` keeps React's classes. `derived` replaces
 * them with part classes and the attributes that select each axis value.
 * `reference` is `derived` without the wiring Base UI adds at runtime.
 */
function serialize(mode, info, axes, values, rootPart, customElement) {
  const lines = []
  const pretty = mode === "reference"
  const stand = document.querySelector("[data-hui-root]")
  // A submenu's portal sits inside its parent's popup and is written there.
  const portals = stand
    ? [...document.querySelectorAll("[data-base-ui-portal]")].filter(
        (portal) => !portal.parentElement.closest("[data-base-ui-portal]") && !stand.contains(portal)
      )
    : []
  let adopting = false

  function axisAttributes(name) {
    const result = []
    for (const axis of axes) {
      if ((axis.on ?? rootPart) !== name) continue
      const value = values[axis.name]
      if (value === axis.values[0]) continue
      // A boolean that is off is the attribute's absence, as React renders it.
      if (value === true) result.push([axis.attr, ""])
      else if (value !== false) result.push([axis.attr, String(value)])
    }
    return result
  }

  function visit(node, depth) {
    if (node.nodeType === 3) {
      const text = node.textContent
      if (!text.trim()) return
      lines.push(pretty ? `${"  ".repeat(depth)}${escapeText(text.trim())}` : escapeText(text))
      return
    }
    if (node.nodeType !== 1) return
    const element = node
    const details = info.get(element) ?? {}
    const isStand = element === stand
    const tag = isStand && pretty && customElement ? customElement : element.tagName.toLowerCase()
    if (element.hasAttribute("data-base-ui-portal")) {
      if (stand && !adopting && portals.includes(element)) return
      for (const child of element.childNodes) visit(child, depth)
      return
    }
    if (element.hasAttribute("data-hui-host")) {
      for (const child of element.childNodes) visit(child, depth)
      return
    }
    if (element.hasAttribute("data-base-ui-focus-guard")) return
    if (
      element.hasAttribute("data-base-ui-inert") &&
      element.getAttribute("role") === "presentation" &&
      !element.childNodes.length &&
      !classList(element).length
    ) {
      return
    }

    const attributes = new Map()
    for (const attribute of element.attributes) {
      const { name, value } = attribute
      if (name.startsWith("data-base-ui-") || name === "data-hui-use" || name === "data-hui-root") continue
      if (isStand && pretty && name === "style") continue
      if (mode !== "truth" && (name === "data-slot" || name === "data-hui")) continue
      if (mode === "reference") {
        if (name === "id" && GENERATED_ID.test(value)) continue
        if (ID_REFERENCES.has(name) && value.split(/\s+/).every((id) => GENERATED_ID.test(id))) continue
      }
      attributes.set(name, value)
    }
    if (mode !== "truth") {
      attributes.delete("class")
      const partClass = details.use ?? details.name
      if (isStand && pretty && customElement) {
        for (const [name, value] of axisAttributes(details.name)) attributes.set(name, value)
      } else if (partClass) {
        const ordered = new Map([["class", `hui-${partClass}`]])
        for (const [name, value] of attributes) ordered.set(name, value)
        attributes.clear()
        for (const [name, value] of ordered) attributes.set(name, value)
        if (details.name) for (const [name, value] of axisAttributes(details.name)) attributes.set(name, value)
      }
    }

    const open = `<${tag}${[...attributes]
      .map(([name, value]) => (value === "" ? ` ${name}` : ` ${name}="${escapeAttribute(value)}"`))
      .join("")}>`
    const indent = pretty ? "  ".repeat(depth) : ""
    if (VOID_TAGS.has(tag)) {
      lines.push(indent + open)
      return
    }
    const children = [...element.childNodes].filter(
      (child) => child.nodeType === 1 || (child.nodeType === 3 && child.textContent.trim())
    )
    if (pretty && children.length === 1 && children[0].nodeType === 3 && !isStand) {
      lines.push(`${indent}${open}${escapeText(children[0].textContent.trim())}</${tag}>`)
      return
    }
    if (pretty && !children.length && !(isStand && portals.length)) {
      lines.push(`${indent}${open}</${tag}>`)
      return
    }
    lines.push(indent + open)
    for (const child of element.childNodes) visit(child, depth + 1)
    if (isStand) {
      adopting = true
      for (const portal of portals) visit(portal, depth + 1)
      adopting = false
    }
    lines.push(`${indent}</${tag}>`)
  }

  for (const child of document.body.childNodes) visit(child, 0)
  return lines.join(pretty ? "\n" : "")
}

/** The smallest set of axes that decides whether a class is present. */
function dependencies(axes, combos, present) {
  const indexes = axes.map((_, index) => index)
  for (let size = 0; size <= indexes.length; size++) {
    for (const subset of subsets(indexes, size)) {
      const seen = new Map()
      let consistent = true
      for (const [comboIndex, isPresent] of present) {
        const key = JSON.stringify(subset.map((index) => combos[comboIndex][axes[index].name]))
        if (!seen.has(key)) seen.set(key, isPresent)
        else if (seen.get(key) !== isPresent) {
          consistent = false
          break
        }
      }
      if (consistent) return subset
    }
  }
  return indexes
}

function* subsets(items, size, start = 0, chosen = []) {
  if (chosen.length === size) {
    yield chosen
    return
  }
  for (let index = start; index < items.length; index++) {
    yield* subsets(items, size, index + 1, [...chosen, items[index]])
  }
}

async function captureGroup(fixture, group, groupIndex) {
  const axes = Object.entries(group.axes ?? {}).map(([name, axis]) => normalizeAxis(name, axis))
  const combos = combinations(axes)
  if (combos.length > MAX_COMBINATIONS) {
    throw new Error(`${fixture.name}: ${combos.length} combinations. Split the fixture into groups.`)
  }
  const parts = new Map()
  const problems = new Set()
  const parity = []
  let reference = ""
  let rootPart
  const parityIndexes = new Set(
    combos.length <= MAX_PARITY_COMBINATIONS
      ? combos.keys()
      : combos.flatMap((combo, index) =>
          axes.filter((axis) => combo[axis.name] !== axis.values[0]).length <= 1 ? [index] : []
        )
  )

  for (const [comboIndex, values] of combos.entries()) {
    const host = document.createElement("div")
    host.setAttribute("data-hui-host", "")
    document.body.append(host)
    const root = createRoot(host)
    await act(async () => {
      root.render(group.render(values))
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 24))
    })

    const { info, problems: found } = identify(group, fixture.name)
    for (const problem of found) problems.add(problem)

    const stand = document.querySelector("[data-hui-root]")
    const seenInRender = new Map()
    for (const [element, details] of info) {
      if (!details.name) continue
      rootPart ??= details.name
      let part = parts.get(details.name)
      if (!part) {
        part = {
          name: details.name,
          slot: details.slot,
          marked: details.marked,
          tags: new Set(),
          within: new Set(),
          order: [],
          seen: new Map(),
        }
        parts.set(details.name, part)
      }
      part.tags.add(element.tagName.toLowerCase())
      for (let node = element.parentElement; node; node = node.parentElement) {
        const ancestor = info.get(node)?.name
        if (ancestor) part.within.add(ancestor)
        // Portal content is written back inside the component root.
        if (node.hasAttribute("data-base-ui-portal") && stand) {
          part.within.add(info.get(stand).name)
          for (let outer = stand.parentElement; outer; outer = outer.parentElement) {
            const name = info.get(outer)?.name
            if (name) part.within.add(name)
          }
        }
      }
      const classes = new Set(details.classes)
      const previous = seenInRender.get(details.name)
      if (previous && (previous.size !== classes.size || [...classes].some((name) => !previous.has(name)))) {
        problems.add(
          `${fixture.name}: two "${details.name}" elements in one render have different classes. Make the difference an axis.`
        )
      }
      seenInRender.set(details.name, classes)
      for (const name of details.classes) if (!part.order.includes(name)) part.order.push(name)
      part.seen.set(comboIndex, classes)
    }

    if (comboIndex === 0) reference = serialize("reference", info, axes, values, rootPart, fixture.element)
    if (parityIndexes.has(comboIndex)) {
      parity.push({
        id: [fixture.name, groupIndex, ...axes.map((axis) => `${axis.name}=${values[axis.name]}`)].join(" "),
        truth: serialize("truth", info, axes, values, rootPart, fixture.element),
        derived: serialize("derived", info, axes, values, rootPart, fixture.element),
      })
    }

    await act(async () => {
      root.unmount()
    })
    document.body.replaceChildren()
  }

  const result = []
  for (const part of parts.values()) {
    const rules = new Map()
    for (const className of part.order) {
      const present = new Map([...part.seen].map(([comboIndex, classes]) => [comboIndex, classes.has(className)]))
      const subset = dependencies(axes, combos, present)
      const emitted = new Set()
      for (const [comboIndex, isPresent] of present) {
        if (!isPresent) continue
        const when = subset.map((index) => [axes[index].name, combos[comboIndex][axes[index].name]])
        const key = JSON.stringify(when)
        if (emitted.has(key)) continue
        emitted.add(key)
        if (!rules.has(key)) rules.set(key, { when, classes: [] })
        rules.get(key).classes.push(className)
      }
    }
    result.push({
      name: part.name,
      // The data-slot React renders, when the part is named differently.
      // Rules that look for that slot must find this part too.
      ...(part.slot && part.slot !== part.name ? { slot: part.slot } : {}),
      // No data-slot in React: page-wide heading rules still reach it there.
      ...(part.slot ? {} : { unslotted: true }),
      // Carries React's data-hui marker, which some theme rules require.
      ...(part.marked ? { marked: true } : {}),
      tags: [...part.tags].sort(),
      within: [...part.within].sort(),
      rules: [...rules.values()].sort((a, b) => a.when.length - b.when.length),
    })
  }

  return {
    axes: axes.map((axis) => ({ ...axis, on: axis.on ?? rootPart })),
    parts: result,
    reference,
    parity,
    problems: [...problems],
  }
}

/**
 * Combine what two groups saw of one part. Each group holds the other's axes
 * at their defaults, so a class that depends on an axis in one group looks
 * unconditional in the other. Such a class belongs to the axis.
 */
function mergePart(existing, incoming) {
  const conditional = (part) => new Set(part.rules.filter((rule) => rule.when.length).flatMap((rule) => rule.classes))
  const base = (part) => part.rules.find((rule) => rule.when.length === 0)?.classes ?? []
  const fromExisting = conditional(existing)
  const fromIncoming = conditional(incoming)
  const merged = [...base(existing).filter((name) => !fromIncoming.has(name))]
  for (const name of base(incoming)) {
    if (!fromExisting.has(name) && !merged.includes(name)) merged.push(name)
  }
  const rules = [...existing.rules.filter((rule) => rule.when.length)]
  for (const rule of incoming.rules.filter((item) => item.when.length)) {
    const same = rules.find((item) => JSON.stringify(item.when) === JSON.stringify(rule.when))
    if (!same) rules.push(rule)
    else for (const name of rule.classes) if (!same.classes.includes(name)) same.classes.push(name)
  }
  existing.rules = [...(merged.length ? [{ when: [], classes: merged }] : []), ...rules].sort(
    (a, b) => a.when.length - b.when.length
  )
  existing.tags = [...new Set([...existing.tags, ...incoming.tags])].sort()
  existing.within = [...new Set([...existing.within, ...incoming.within])].sort()
}

const components = []
const parityPages = []
const allProblems = []
const markup = new Map()

for (const fixture of fixtures) {
  const groups = [fixture, ...(fixture.groups ?? [])]
  const component = { name: fixture.name, element: fixture.element ?? null, root: null, axes: [], parts: [] }
  const references = []
  for (const [groupIndex, group] of groups.entries()) {
    const captured = await captureGroup(fixture, group, groupIndex)
    allProblems.push(...captured.problems)
    component.root ??= captured.parts[0]?.name ?? null
    for (const axis of captured.axes) {
      const existing = component.axes.find((item) => item.name === axis.name && item.on === axis.on)
      if (!existing) component.axes.push(axis)
      else if (JSON.stringify(existing) !== JSON.stringify(axis)) {
        allProblems.push(`${fixture.name}: axis "${axis.name}" is declared differently in two groups.`)
      }
    }
    for (const part of captured.parts) {
      const existing = component.parts.find((item) => item.name === part.name)
      if (!existing) component.parts.push(part)
      else mergePart(existing, part)
    }
    // Base UI briefly appends a word joiner to announce the initial combobox
    // results. Keep that transient marker out of the exported static example.
    references.push(fixture.name === "combobox"
      ? captured.reference.replace(/\u2060(?=<\/div>)/g, "")
      : captured.reference)
    parityPages.push(...captured.parity)
  }
  components.push(component)
  markup.set(fixture.name, `${references.join("\n\n")}\n`)
}

console.error = originalError
const duplicates = new Map()
for (const component of components) {
  for (const part of component.parts) {
    if (duplicates.has(part.name)) {
      allProblems.push(`Part "${part.name}" is defined by both ${duplicates.get(part.name)} and ${component.name}.`)
    }
    duplicates.set(part.name, component.name)
  }
}
if (allProblems.length) {
  throw new Error(`Fixtures need attention:\n${[...new Set(allProblems)].map((line) => `  - ${line}`).join("\n")}`)
}
for (const message of consoleErrors) console.warn(`React logged: ${message.slice(0, 200)}`)

await writeFile(path.join(cacheRoot, "parity.json"), JSON.stringify(parityPages))
const manifest = `${JSON.stringify({ components }, null, 2)}\n`
const partCount = components.reduce((total, component) => total + component.parts.length, 0)

if (isolated) {
  // Trying fixtures: keep the result in the scratch folder and show the markup.
  await writeFile(path.join(cacheRoot, "components.json"), manifest)
  for (const [name, html] of markup) console.log(`<!-- ${name} -->\n${html}`)
  console.log(`Captured ${components.length} components and ${partCount} parts.`)
} else if (only.length) {
  throw new Error("Capture every fixture to update html/generated, or use npm run html:try for a few.")
} else {
  const manifestPath = path.join(generatedRoot, "components.json")
  if (check) {
    const drift = []
    if ((await readFile(manifestPath, "utf8").catch(() => "")) !== manifest) drift.push("components.json")
    for (const [name, html] of markup) {
      const current = await readFile(path.join(generatedRoot, "markup", `${name}.html`), "utf8").catch(() => "")
      if (current !== html) drift.push(`markup/${name}.html`)
    }
    if (drift.length) {
      throw new Error(
        `html/generated is out of date (${drift.length} files). Run npm run html:capture.\n${drift
          .slice(0, 20)
          .map((file) => `  - ${file}`)
          .join("\n")}`
      )
    }
  } else {
    await rm(path.join(generatedRoot, "markup"), { recursive: true, force: true })
    await mkdir(path.join(generatedRoot, "markup"), { recursive: true })
    await writeFile(manifestPath, manifest)
    for (const [name, html] of markup) await writeFile(path.join(generatedRoot, "markup", `${name}.html`), html)
  }
  console.log(
    `${check ? "Verified" : "Captured"} ${components.length} components and ${partCount} parts from ${selected.length} fixtures.`
  )
}

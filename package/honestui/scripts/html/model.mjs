// Names and selectors shared by the stylesheet build and the generators that
// write framework wrappers. One place decides what a part's class is and how
// an axis value is selected, so CSS, wrappers, and docs cannot disagree.
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
export const PREFIX = "hui"

/**
 * Scratch files. `npm run html:try` points HUI_HTML_CACHE at a folder of its
 * own, so trying one fixture never touches the full build or another run.
 */
export const cacheRoot = process.env.HUI_HTML_CACHE
  ? path.resolve(process.env.HUI_HTML_CACHE)
  : path.join(packageRoot, "node_modules", ".cache", "honestui-html")
export const isolated = Boolean(process.env.HUI_HTML_CACHE)

/** The checked-in manifest, or the scratch one while trying a fixture. */
export async function loadComponents() {
  const file = isolated
    ? path.join(cacheRoot, "components.json")
    : path.join(packageRoot, "html", "generated", "components.json")
  return JSON.parse(await readFile(file, "utf8")).components
}

export function partClass(name) {
  return `${PREFIX}-${name}`
}

/**
 * The modifier class for each axis value, keyed `axis\0value`. A value that
 * two axes on the same part share, such as `default`, takes the axis name so
 * the classes stay distinct.
 */
export function modifierNames(component) {
  const names = new Map()
  const byTarget = new Map()
  for (const axis of component.axes) {
    if (!axis.modifier) continue
    if (!byTarget.has(axis.on)) byTarget.set(axis.on, [])
    byTarget.get(axis.on).push(axis)
  }
  for (const [target, axes] of byTarget) {
    const label = (axis) => axis.label ?? axis.name
    const shortName = (axis, value) =>
      value === true ? label(axis) : value === false ? `no-${label(axis)}` : String(value)
    const counts = new Map()
    for (const axis of axes) {
      for (const value of axis.values.slice(1)) {
        const short = shortName(axis, value)
        counts.set(short, (counts.get(short) ?? 0) + 1)
      }
    }
    for (const axis of axes) {
      for (const value of axis.values.slice(1)) {
        const short = shortName(axis, value)
        const suffix = counts.get(short) > 1 || /^\d/.test(short) ? `${label(axis)}-${short}` : short
        names.set(`${axis.name}\0${value}`, `${partClass(target)}--${suffix}`)
      }
    }
  }
  return names
}

/** The selector for a part. A root with a custom element also matches its tag. */
export function partSelector(component, name) {
  const className = `.${partClass(name)}`
  return component.element && component.root === name ? `:is(${className},${component.element})` : className
}

function valueSelectors(axis, value, modifiers) {
  const attribute =
    value === true ? `[${axis.attr}]:not([${axis.attr}="false"])` : `[${axis.attr}="${value}"]`
  const modifier = modifiers.get(`${axis.name}\0${value}`)
  return modifier ? [attribute, `.${modifier}`] : [attribute]
}

/**
 * A selector that matches the axis target when it holds one of `values`.
 * The default value is whatever is left when no other value is selected, so
 * an element with no attribute and no modifier class gets the default.
 */
export function conditionSelector(axis, values, modifiers) {
  const wanted = new Set(values.map(String))
  const selectorsFor = (list) => list.flatMap((value) => valueSelectors(axis, value, modifiers))
  const others = axis.values.slice(1)
  if (wanted.has(String(axis.values[0]))) {
    const excluded = selectorsFor(others.filter((value) => !wanted.has(String(value))))
    return excluded.length ? `:not(${excluded.join(",")})` : ""
  }
  return `:where(${selectorsFor(others.filter((value) => wanted.has(String(value)))).join(",")})`
}

/**
 * The full selector for one rule of a part. Conditions on the part itself
 * attach to it; conditions on another part look for that part as an ancestor.
 * `:where()` keeps every rule at one class of specificity, which is what the
 * Tailwind utilities it was derived from have.
 */
export function ruleSelector(component, part, conditions, modifiers) {
  let selector = partSelector(component, part.name)
  for (const [axisName, values] of conditions) {
    const axis = component.axes.find((item) => item.name === axisName)
    if (!axis) throw new Error(`${component.name}: unknown axis "${axisName}" on part "${part.name}".`)
    const condition = conditionSelector(axis, values, modifiers)
    if (!condition) continue
    const scoped = condition.startsWith(":where(") ? condition : `:where(${condition})`
    if (axis.on === part.name) selector += scoped
    else if (axis.name === "orientation" && axis.on === "resizable-panel-group") {
      // A nested group owns its divider even if its parent has another orientation.
      const parent = part.name === "resizable-handle-grip" ? " > .hui-resizable-handle" : ""
      selector += `:where(${partSelector(component, axis.on)}${scoped}${parent} > *)`
    } else selector += `:where(${partSelector(component, axis.on)}${scoped} *)`
  }
  return selector
}

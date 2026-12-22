// Builds the framework-free stylesheet from html/generated/components.json.
//
// Each part's classes are compiled by Tailwind itself, through @apply, into a
// rule for `.hui-<part>`. Nothing is translated by hand, so a change to a
// React component reaches the stylesheet the next time the fixtures are
// captured.
//
// Output, in dist/:
//   html.css          tokens, a scoped reset, and every component, in layers
//   html.embed.css    the same components without layers or page-wide rules,
//                     for a page whose own styles are not layered
//   html.min.css, html.embed.min.css
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import tailwindcss from "@tailwindcss/postcss"
import { __unstable__loadDesignSystem as loadDesignSystem } from "@tailwindcss/node"
import { transform } from "lightningcss"
import postcss from "postcss"
import selectorParser from "postcss-selector-parser"
import {
  cacheRoot,
  isolated,
  loadComponents,
  modifierNames,
  packageRoot,
  partClass,
  partSelector,
  ruleSelector,
} from "./model.mjs"

const quiet = process.argv.includes("--quiet")
const core = process.argv.includes("--core")
const coreComponents = new Set([
  "alert", "aspect-ratio", "badge", "breadcrumb", "button", "card", "empty", "fieldset",
  "frame", "group", "input", "input-group", "label", "native-select", "pagination",
  "separator", "skeleton", "spinner", "table", "textarea",
])
const components = (await loadComponents()).filter(component => !core || coreComponents.has(component.name))
const pkg = JSON.parse(await readFile(path.join(packageRoot, "package.json"), "utf8"))

// The registry components compile against the site's Tailwind setup. Its
// custom variants, utilities, and theme keys are read from the checked-in copy
// so this build cannot drift from them.
const siteCssPath = path.join(packageRoot, "src", "honest-ai", "styles", "site.css")
const siteRoot = postcss.parse(await readFile(siteCssPath, "utf8"), { from: siteCssPath })
const siteConfig = siteRoot.nodes
  .filter((node) => node.type === "atrule" && ["custom-variant", "utility", "property", "theme"].includes(node.name))
  .filter((node) => !(node.name === "custom-variant" && node.params.startsWith("dark ")))
  .map((node) => (node.nodes ? node.toString() : `${node.toString()};`))
  .join("\n\n")

const config = `@layer theme, base, components, utilities;
@import "tailwindcss/theme" layer(theme);
@import "tailwindcss/utilities" layer(utilities) source(none);
@import "tw-animate-css";

/* Dark mode follows the theme attribute as well as the class. */
@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));

${siteConfig}
`

await mkdir(cacheRoot, { recursive: true })
const design = await loadDesignSystem(config, { base: packageRoot })

/** Split `hover:data-[x]:flex` into its variant prefix and utility. */
function variantSignature(token) {
  let depth = 0
  let last = -1
  for (let index = 0; index < token.length; index++) {
    const character = token[index]
    if (character === "[" || character === "(") depth++
    else if (character === "]" || character === ")") depth--
    else if (character === ":" && depth === 0) last = index
  }
  return last === -1 ? "" : token.slice(0, last)
}

function declaredProperties(css) {
  const properties = new Set()
  if (!css) return properties
  postcss.parse(css).walkDecls((declaration) => {
    if (!declaration.prop.startsWith("--tw-")) properties.add(declaration.prop)
  })
  return properties
}

const BOX_SIDES = ["top", "right", "bottom", "left", "inset-inline", "inset-block"]
function propertiesOverlap(first, second) {
  for (const a of first) {
    for (const b of second) {
      if (a === b || a.startsWith(`${b}-`) || b.startsWith(`${a}-`)) return true
      if ((a === "inset" && BOX_SIDES.some((side) => b.startsWith(side))) || (b === "inset" && BOX_SIDES.some((side) => a.startsWith(side)))) return true
    }
  }
  return false
}

/**
 * Turn the captured rules into selectors. Classes that depend on one axis are
 * grouped by the set of values they apply to, so a class shared by three
 * variants is written once.
 */
function selectorRules(component, part, modifiers) {
  const rules = []
  const single = new Map()
  for (const rule of part.rules) {
    if (rule.when.length === 0) {
      rules.push({ conditions: [], classes: [...rule.classes] })
    } else if (rule.when.length === 1) {
      const [axis, value] = rule.when[0]
      for (const className of rule.classes) {
        const key = `${axis}\0${className}`
        if (!single.has(key)) single.set(key, { axis, className, values: [] })
        single.get(key).values.push(value)
      }
    } else {
      rules.push({ conditions: rule.when.map(([axis, value]) => [axis, [value]]), classes: [...rule.classes] })
    }
  }
  const grouped = new Map()
  for (const { axis, className, values } of single.values()) {
    const declared = component.axes.find((item) => item.name === axis).values
    const ordered = declared.filter((value) => values.includes(value))
    const key = `${axis}\0${JSON.stringify(ordered)}`
    if (!grouped.has(key)) grouped.set(key, { conditions: [[axis, ordered]], classes: [] })
    grouped.get(key).classes.push(className)
  }
  const axisOrder = component.axes.map((axis) => axis.name)
  const groupedRules = [...grouped.values()].sort(
    (a, b) => axisOrder.indexOf(a.conditions[0][0]) - axisOrder.indexOf(b.conditions[0][0])
  )
  const base = rules.filter((rule) => rule.conditions.length === 0)
  const compound = rules.filter((rule) => rule.conditions.length > 1)
  // Composed controls retain the outer part class as a behavior hook.
  // As in React's render prop, the inner control owns the visual styles.
  const bare = ["toolbar-button", "toolbar-input", "toolbar-link", "combobox-trigger"].includes(part.name)
    ? ":not(:where(.hui-button, .hui-toggle, .hui-toggle-group-item, .hui-select-trigger, .hui-input, .hui-input-control))"
    : ""
  return [...base, ...groupedRules, ...compound].map((rule) => ({
    ...rule,
    selector: ruleSelector(component, part, rule.conditions, modifiers) + bare,
  }))
}

function mutuallyExclusive(first, second) {
  for (const [axis, values] of first.conditions) {
    const other = second.conditions.find(([name]) => name === axis)
    if (other && !values.some((value) => other[1].includes(value))) return true
  }
  return false
}

// Classes that libraries put on their own elements. They are not Tailwind
// utilities, so the rule each one stands for is written here, or the class is
// named as having no rule at all.
const EXTERNAL_CLASSES = {
  // Base UI hides the native scrollbar of a scroll area's viewport.
  "base-ui-disable-scrollbar": (selector) =>
    `${selector} { scrollbar-width: none; }\n${selector}::-webkit-scrollbar { display: none; }`,
}
const INERT_CLASSES = /^rdp-/

const markers = new Map()
const external = []
const unknown = []
const warnings = []
const lines = []
let exactGroups = 0

for (const component of components) {
  const modifiers = modifierNames(component)
  lines.push(`/* ${component.name} */`)
  for (const part of component.parts) {
    for (const axisName of new Set(part.rules.flatMap((rule) => rule.when.map(([axis]) => axis)))) {
      const axis = component.axes.find((item) => item.name === axisName)
      if (axis.on !== part.name && !part.within.includes(axis.on)) {
        warnings.push(`${component.name}: "${part.name}" depends on ${axisName}, set on "${axis.on}", which is not its ancestor in the React tree.`)
      }
    }
    const rules = selectorRules(component, part, modifiers)
    const tokens = [...new Set(rules.flatMap((rule) => rule.classes))]
    const rank = new Map(design.getClassOrder(tokens))
    const compiled = new Map(design.candidatesToCss(tokens).map((css, index) => [tokens[index], css]))
    const properties = new Map(tokens.map((token) => [token, declaredProperties(compiled.get(token))]))

    for (const token of tokens) {
      if (rank.get(token) != null) continue
      if (/^(group|peer)(\/[\w-]+)?$/.test(token)) {
        if (!markers.has(token)) markers.set(token, new Set())
        markers.get(token).add(partSelector(component, part.name))
      } else if (EXTERNAL_CLASSES[token]) {
        external.push(EXTERNAL_CLASSES[token](partSelector(component, part.name)))
      } else if (!INERT_CLASSES.test(token)) {
        unknown.push(`${component.name}: "${token}" on ${part.name}`)
      }
    }

    const signatures = new Map()
    for (const token of tokens) {
      if (rank.get(token) == null) continue
      const signature = variantSignature(token)
      if (!signatures.has(signature)) signatures.set(signature, [])
      signatures.get(signature).push(token)
    }
    const groups = [...signatures.values()].sort((a, b) => {
      const first = a.reduce((min, token) => (rank.get(token) < min ? rank.get(token) : min), rank.get(a[0]))
      const second = b.reduce((min, token) => (rank.get(token) < min ? rank.get(token) : min), rank.get(b[0]))
      return first < second ? -1 : first > second ? 1 : 0
    })

    for (const group of groups) {
      const members = new Set(group)
      const perRule = rules.map((rule) => rule.classes.filter((token) => members.has(token)))
      // Rules are written base first. If Tailwind would order two classes
      // that touch the same property the other way round, follow Tailwind
      // class by class for this group instead.
      let inverted = false
      for (let i = 0; i < rules.length && !inverted; i++) {
        for (let j = i + 1; j < rules.length && !inverted; j++) {
          if (mutuallyExclusive(rules[i], rules[j])) continue
          inverted = perRule[i].some((early) =>
            perRule[j].some(
              (late) => rank.get(early) > rank.get(late) && propertiesOverlap(properties.get(early), properties.get(late))
            )
          )
        }
      }
      if (!inverted) {
        rules.forEach((rule, index) => {
          if (perRule[index].length) lines.push(`${rule.selector} { @apply ${perRule[index].join(" ")}; }`)
        })
        continue
      }
      exactGroups++
      const ordered = rules
        .flatMap((rule, index) => perRule[index].map((token) => ({ selector: rule.selector, token })))
        .sort((a, b) => (rank.get(a.token) < rank.get(b.token) ? -1 : 1))
      let run = null
      for (const item of ordered) {
        if (run && run.selector === item.selector) run.tokens.push(item.token)
        else {
          if (run) lines.push(`${run.selector} { @apply ${run.tokens.join(" ")}; }`)
          run = { selector: item.selector, tokens: [item.token] }
        }
      }
      if (run) lines.push(`${run.selector} { @apply ${run.tokens.join(" ")}; }`)
    }
  }
}

if (unknown.length) {
  throw new Error(
    `These classes are not Tailwind utilities, so they cannot be compiled:\n${unknown.map((line) => `  - ${line}`).join("\n")}`
  )
}

// A root that renders no element in React has no rules, and a custom element
// is inline by default. Take it out of the layout, as if it were not there.
for (const component of components) {
  if (!component.element) continue
  const root = component.parts.find((part) => part.name === component.root)
  if (!root || root.rules.every((rule) => rule.classes.length === 0)) {
    external.push(`${component.element} { display: contents; }`)
  }
}

const elements = components.map((component) => component.element).filter(Boolean)
const elementList = elements.length ? elements.join(", ") : "hui-none"
// html/native.css, then every file in html/native/, in name order.
const nativeFiles = [
  "native.css",
  ...(await readdir(path.join(packageRoot, "html", "native")).catch(() => []))
    .filter((file) => file.endsWith(".css"))
    .sort()
    .map((file) => path.join("native", file)),
]
const readHtmlCss = (file) =>
  readFile(path.join(packageRoot, "html", file), "utf8").then((css) => css.replaceAll("__HUI_ELEMENTS__", elementList))
const baseCss = await readHtmlCss("base.css")
const nativeCss = (await Promise.all(nativeFiles.map(readHtmlCss))).join("\n")

const entryPath = path.join(packageRoot, "html", "__entry.css")
// The reset comes before the theme: both have rules of equal specificity for
// ::before and ::after, and the theme's must win.
const sourceFor = (theme) => `${config}
@import "${resetImport}" layer(base);
@import "${theme}";

@layer components {
${lines.join("\n")}

${external.join("\n")}

${nativeCss}
}
`

// Base UI marks state with data attributes. These selectors let the same
// rules match the native state, so a plain <input disabled> or <details open>
// is styled without a script.
const NATIVE_STATES = {
  "data-disabled": [":disabled", '[aria-disabled="true"]'],
  "data-checked": [":checked", '[aria-checked="true"]'],
  "data-indeterminate": [":indeterminate", '[aria-checked="mixed"]'],
  "data-invalid": ['[aria-invalid="true"]', ":user-invalid"],
  "data-required": [":required", '[aria-required="true"]'],
  "data-readonly": ["[readonly]", '[aria-readonly="true"]'],
  "data-open": ["[open]", ":popover-open"],
  "data-popup-open": ['[aria-expanded="true"]:where([aria-haspopup]:not([aria-haspopup="false"]))'],
  "data-panel-open": ['[aria-expanded="true"]'],
  "data-pressed": ['[aria-pressed="true"]'],
  "data-selected": ['[aria-selected="true"]'],
  "data-placeholder": [":placeholder-shown"],
}

// Every part React renders under one data-slot. A part named through `parts`
// keeps its slot, so a rule that looks for the slot still finds it.
const partsBySlot = new Map()
const allParts = []
for (const component of components) {
  const modifiers = modifierNames(component)
  for (const part of component.parts) {
    allParts.push({ component, part, modifiers })
    for (const slot of new Set([part.name, part.slot].filter(Boolean))) {
      if (!partsBySlot.has(slot)) partsBySlot.set(slot, [])
      partsBySlot.get(slot).push(partClass(part.name))
    }
  }
}

/** The tag and slot named in the compound selector that holds `node`. */
function compoundContext(node) {
  const context = { tag: null, slot: null }
  for (let current = node; current && current.type !== "root"; current = current.parent) {
    const siblings = current.parent?.nodes ?? []
    const index = siblings.indexOf(current)
    for (const direction of [-1, 1]) {
      for (let i = index + direction; i >= 0 && i < siblings.length; i += direction) {
        const sibling = siblings[i]
        if (sibling.type === "combinator") break
        if (sibling.type === "tag") context.tag ??= sibling.value
        if (sibling.type === "attribute" && sibling.attribute === "data-slot" && sibling.value) context.slot ??= sibling.value
      }
    }
    if (context.tag || context.slot) break
  }
  return context
}

/**
 * Selectors for the parts whose React classes contain `text`. A class string
 * such as `[&_svg:not([class*='size-'])]:size-4` asks whether an element has
 * a class of its own; here that class has become a part class, so the test
 * names the parts that had one.
 */
function partsWithClass(text, { tag, slot }) {
  const selectors = new Set()
  for (const { component, part, modifiers } of allParts) {
    if (tag && !part.tags.includes(tag)) continue
    if (slot && part.name !== slot && part.slot !== slot) continue
    const matching = part.rules.filter((rule) => rule.classes.some((name) => name.includes(text)))
    if (!matching.length) continue
    if (matching.some((rule) => rule.when.length === 0)) {
      selectors.add(partSelector(component, part.name))
      continue
    }
    for (const rule of matching) {
      selectors.add(ruleSelector(component, part, rule.when.map(([axis, value]) => [axis, [value]]), modifiers))
    }
  }
  return [...selectors]
}

function rewriteSelectors(root) {
  const processor = selectorParser((selectors) => {
    const replace = (node, source) => {
      const replacement = selectorParser().astSync(source).first.first
      node.replaceWith(replacement)
      replacement.rewritten = true
      replacement.walk?.((child) => {
        child.rewritten = true
      })
    }
    // Class tests first: they read the tag and slot beside them, which the
    // second pass rewrites.
    selectors.walkAttributes((node) => {
      if (node.attribute !== "class" || node.operator !== "*=" || !node.value) return
      // The reset's own "any Honest UI element" test.
      if (node.value.startsWith("hui-")) return
      const matches = partsWithClass(node.value, compoundContext(node))
      if (matches.length) replace(node, `:is([class*="${node.value}"],${matches.join(",")})`)
      else node.rewritten = true
    })
    selectors.walk((node) => {
      if (node.rewritten) return
      if (node.type === "class" && markers.has(node.value)) {
        replace(node, `:is(${[...markers.get(node.value)].join(",")})`)
        return
      }
      if (node.type !== "attribute") return
      if (node.attribute === "data-slot" && node.operator === "=" && node.value) {
        const classes = partsBySlot.get(node.value) ?? [partClass(node.value)]
        replace(node, `:is([data-slot="${node.value}"],${classes.map((name) => `.${name}`).join(",")})`)
      } else if (node.attribute === "data-slot" && !node.operator) {
        // "Any component part": the theme uses this to keep page-wide rules,
        // such as heading sizes, off parts. A part with no data-slot in React
        // is not excluded there, so it is not excluded here.
        const { tag } = compoundContext(node)
        const unslotted = tag
          ? allParts.filter(({ part }) => part.unslotted && part.tags.includes(tag)).map(({ part }) => `.${partClass(part.name)}`)
          : []
        replace(node, `:is([data-slot],[class*="hui-"]${unslotted.length ? `:not(${unslotted.join(",")})` : ""})`)
      } else if (node.attribute === "data-hui" && !node.operator) {
        // The marker React puts on some roots. Theme rules that ask for it
        // reach only the parts that carry it.
        const { slot } = compoundContext(node)
        const marked = allParts
          .filter(({ part }) => part.marked && (!slot || part.name === slot || part.slot === slot))
          .map(({ part }) => `.${partClass(part.name)}`)
        replace(node, `:is(${["[data-hui]", ...marked].join(",")})`)
      } else if (!node.operator && NATIVE_STATES[node.attribute]) {
        let aliases = NATIVE_STATES[node.attribute]
        if (node.attribute === "data-disabled") {
          let selector = node
          while (selector.parent && selector.parent.type !== "root") selector = selector.parent
          // Read-only number steppers expose aria-disabled but keep their default color.
          if (/\.hui-number-field-(?:decrement|increment)\b/.test(selector.toString())) {
            aliases = [":disabled", '[aria-disabled="true"]:where(:not([data-readonly]))']
          }
        }
        replace(node, `:is([${node.attribute}],${aliases.join(",")})`)
      }
    })
  })
  root.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return
    if (!/data-|group|peer|class\*=/.test(rule.selector)) return
    rule.selector = processor.processSync(rule.selector)
  })
}

/** True when every selector in the rule names a component part. */
function targetsComponents(rule) {
  if (rule.type !== "rule") return false
  return rule.selectors.every((selector) => {
    let positive = ""
    let depth = 0
    for (let index = 0; index < selector.length; index++) {
      if (depth === 0 && selector.startsWith(":not(", index)) {
        depth = 1
        index += 4
      } else if (depth > 0) {
        if (selector[index] === "(") depth++
        else if (selector[index] === ")") depth--
      } else positive += selector[index]
    }
    return positive.includes("[data-slot")
  })
}

/**
 * Keep the theme's variables and its component rules, and drop the rules that
 * style the page itself: body, headings, and bare form elements.
 */
function tokensOnly(root) {
  root.walkDecls((declaration) => {
    if (declaration.prop.startsWith("--") || declaration.prop === "color-scheme") return
    if (targetsComponents(declaration.parent)) return
    if (declaration.parent.type === "atrule" && declaration.parent.name === "property") return
    if (declaration.parent.parent?.type === "atrule" && /keyframes$/.test(declaration.parent.parent.name)) return
    declaration.remove()
  })
  let removed = true
  while (removed) {
    removed = false
    root.walk((node) => {
      if ((node.type === "rule" || node.type === "atrule") && node.nodes && node.nodes.length === 0) {
        node.remove()
        removed = true
      }
    })
  }
}

function unlayer(root) {
  // Once the layers are gone, keep the theme's system colors above the
  // ordinary fills and outlines that can otherwise hide the current state.
  const systemColors = root.nodes.filter(node => node.name === "media" && node.params.includes("forced-colors"))
  root.walkAtRules("layer", (rule) => {
    if (rule.nodes) rule.replaceWith(rule.nodes)
    else rule.remove()
  })
  for (const rule of systemColors) root.append(rule)
}

async function compile(theme) {
  const result = await postcss([tailwindcss({ optimize: false })]).process(sourceFor(theme), {
    from: entryPath,
    map: false,
  })
  const root = postcss.parse(result.css)
  rewriteSelectors(root)
  return root
}

const banner = `/*! Honest UI ${pkg.version} | MIT License | honestui.com
 * Generated from the React components. Do not edit; see html/README.md. */\n`
const targets = { chrome: 111 << 16, firefox: 128 << 16, safari: (16 << 16) | (4 << 8) }

function finish(css, minify) {
  const { code } = transform({
    filename: "html.css",
    code: Buffer.from(css),
    minify,
    targets,
    errorRecovery: false,
  })
  return banner + code.toString()
}

await mkdir(path.join(packageRoot, "dist"), { recursive: true })

// In a React app the theme's component rules sit in the components layer and
// the components' own classes in the utilities layer above it. Here those
// classes are the components layer, so the theme's rules move down to base to
// stay beneath them.
const themePath = path.join(packageRoot, "src", "theme.css")
const themeResult = await postcss([tailwindcss({ optimize: false })]).process(await readFile(themePath, "utf8"), {
  from: themePath,
  map: false,
})
const importPath = (file) => path.relative(path.dirname(entryPath), file).split(path.sep).join("/")
await writeFile(path.join(cacheRoot, "reset.css"), baseCss)
const resetImport = importPath(path.join(cacheRoot, "reset.css"))
async function writeTheme(file, change) {
  const theme = postcss.parse(themeResult.css)
  change?.(theme)
  theme.walkAtRules("layer", (rule) => {
    if (rule.params.trim() === "components") rule.params = "base"
  })
  const target = path.join(cacheRoot, file)
  await writeFile(target, theme.toString())
  return importPath(target)
}

const layered = await compile(await writeTheme("theme.css"))

// The embed build keeps the theme's variables and drops its element rules
// (body, headings), then drops the layers so a page's own rules cannot
// override the components by accident of being unlayered.
// Without layers, specificity alone has to keep the theme's component rules
// beneath the components' own classes, so those rules drop to zero.
function lowerThemeRules(theme) {
  theme.walkAtRules("layer", (layer) => {
    if (layer.params.trim() !== "components") return
    layer.walkRules((rule) => {
      rule.selectors = rule.selectors.map((selector) => {
        const pseudo = selector.indexOf("::")
        return pseudo === -1 ? `:where(${selector})` : `:where(${selector.slice(0, pseudo)})${selector.slice(pseudo)}`
      })
    })
  })
}
const embed = await compile(
  await writeTheme("theme-tokens.css", (theme) => {
    tokensOnly(theme)
    lowerThemeRules(theme)
  })
)
unlayer(embed)

const outputs = core ? { "html.core.css": finish(embed.toString(), true) } : {
  "html.css": finish(layered.toString(), false),
  "html.min.css": finish(layered.toString(), true),
  "html.embed.css": finish(embed.toString(), false),
  "html.embed.min.css": finish(embed.toString(), true),
}
const outputRoot = process.env.HUI_HTML_OUT ?? (isolated ? cacheRoot : path.join(packageRoot, "dist"))
for (const [file, css] of Object.entries(outputs)) {
  await writeFile(path.join(outputRoot, file), css)
}
if (!core) await writeFile(path.join(cacheRoot, "source.css"), sourceFor(importPath(path.join(cacheRoot, "theme.css"))))

// A variable that nothing defines usually means a component reads a site-only
// alias. Variables with a fallback, and the ones a script sets at runtime, are
// expected.
const defined = new Set()
const used = new Map()
layered.walkDecls((declaration) => {
  if (declaration.prop.startsWith("--")) defined.add(declaration.prop)
  for (const match of declaration.value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
    used.set(match[1], declaration.parent.selector ?? "")
  }
})
layered.walkAtRules("property", (rule) => defined.add(rule.params.trim()))
const undefinedVariables = [...used.keys()].filter((name) => !defined.has(name)).sort()

if (!quiet) {
  for (const warning of warnings) console.warn(`Note: ${warning}`)
  if (undefinedVariables.length) {
    console.warn(`Variables read without a fallback and not defined here (set at runtime, or missing):\n  ${undefinedVariables.join(", ")}`)
  }
}
const kilobytes = (css) => `${(Buffer.byteLength(css) / 1024).toFixed(1)} kB`
if (core) console.log(`Built html.core.css (${kilobytes(outputs["html.core.css"])}) from ${components.length} components.`)
else console.log(
  `Built html.css (${kilobytes(outputs["html.css"])}, ${kilobytes(outputs["html.min.css"])} minified) and html.embed.css (${kilobytes(outputs["html.embed.min.css"])} minified) from ${components.length} components. ${exactGroups} rule groups follow Tailwind's order class by class.`
)

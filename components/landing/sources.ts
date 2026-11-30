import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import type { AgentSample } from "@/components/landing/agent-samples"
import type { Collection } from "@/components/landing/collection-wall"
import { EDITS } from "@/components/landing/edits"
import { FOLD_END, FOLD_START, pack } from "@/components/landing/packed-code"
import type { SourceItem } from "@/components/landing/source-viewer"
import { highlightCode } from "@/lib/highlight-code"
import { MARKETING_BLOCKS } from "@/lib/marketing/catalog"

const UI_DIR = path.join(process.cwd(), "components", "ui")
const DOCS_DIR = path.join(process.cwd(), "content", "docs")

const SOURCES = [
  { name: "button", title: "Button" },
  { name: "dialog", title: "Dialog", from: "function DialogPopup", to: "function DialogHeader" },
  { name: "slider", title: "Slider" },
  { name: "switch", title: "Switch" },
  { name: "table", title: "Table", from: "function TableRow", to: "function TableSectionHeader" },
] as const

const escape = (text: string) => text.replaceAll("&", "&#x26;").replaceAll("<", "&#x3C;")

// Around an edit, and at the start of a long string, classes stay readable.
const FOLD_FROM = 56
const FOLD_MIN = 18

/**
 * Marks the long runs inside class strings so the viewer can fold them, the way
 * an editor does. Nothing is removed: the folded text is still in the page, and
 * one button shows it. Classes an edit touches always stay visible.
 */
function fold(source: string, kept: readonly string[]) {
  return source.replace(/"([^"\n]+)"/g, (literal, text: string) => {
    if (text.length < FOLD_FROM || !/[\s[(]/.test(text)) return literal
    const keep = Array<boolean>(text.length).fill(false)
    const first = text.match(/^\S+/)?.[0] ?? ""
    if (first.length <= 24) keep.fill(true, 0, first.length)
    for (const part of kept) {
      for (let at = text.indexOf(part); at >= 0; at = text.indexOf(part, at + 1)) {
        const start = text.lastIndexOf(" ", at) + 1
        const end = text.indexOf(" ", at + part.length)
        keep.fill(true, start, end < 0 ? text.length : end)
      }
    }
    let out = ""
    for (let i = 0; i < text.length; ) {
      let j = i
      while (j < text.length && keep[j] === keep[i]) j++
      const run = text.slice(i, j)
      const [, lead, body, tail] = run.match(/^(\s*)([\s\S]*?)(\s*)$/)!
      out += keep[i] || body.length < FOLD_MIN ? run : `${lead}${FOLD_START}${body}${FOLD_END}${tail}`
      i = j
    }
    return `"${out}"`
  })
}

// The colors the highlighter uses here, in the order of the .k classes in CSS.
const TOKEN_COLORS = ["#A0111F", "#032563", "#702C00", "#023B95", "#66707B", "#024C1A", "#622CBC"]

/**
 * Swaps each token's two inline colors for a short class and drops them from
 * plain text. The page carries about 1,500 tokens, twice, so this is most of
 * its weight. Colors not listed keep their inline styles.
 */
function compact(html: string) {
  const compacted = html
    .replace(/<span style="--shiki-light:#0E1116;--shiki-dark:#F0F3F6">([^<]*)<\/span>/g, "$1")
    .replace(/style="--shiki-light:(#\w{6});--shiki-dark:#\w{6}"/g, (style, color) => {
      const index = TOKEN_COLORS.indexOf(color)
      return index < 0 ? style : `class="k${index}"`
    })
    .replaceAll('class="line" data-line=""', 'data-line=""')
    .replace(/<pre class="[^"]*"/, '<pre class="no-scrollbar"')
  return pack(compacted)
}

/**
 * The real source of each component, with every edit marked inline. An edit
 * whose text is no longer in the file is left out rather than shown wrong.
 */
export async function getSourceItems(): Promise<SourceItem[]> {
  return Promise.all(
    SOURCES.map(async (entry) => {
      const source = (await readFile(path.join(UI_DIR, `${entry.name}.tsx`), "utf8")).trimEnd()
      const lines = source.split("\n")
      const first = "from" in entry ? Math.max(lines.findIndex((line) => line.startsWith(entry.from)), 0) : 0
      const end = "from" in entry ? lines.findIndex((line) => line.startsWith(entry.to)) : -1
      const last = end > first ? end : lines.length
      const shown = lines.slice(first, last).join("\n").trimEnd()
      const edits = (EDITS[entry.name] ?? []).filter((edit) => edit.changes.every(([from]) => shown.includes(from)))

      const kept = edits.flatMap((edit) => edit.changes.map(([from]) => from))
      let html = await highlightCode(fold(shown, kept), "tsx", { showLineNumbers: false })
      edits.forEach((edit, index) => {
        for (const [from, to] of edit.changes) {
          html = html.replace(
            escape(from),
            () => `<span data-edit="${index}"><del>${escape(from)}</del><ins>${escape(to)}</ins></span>`,
          )
        }
      })

      return {
        name: entry.name,
        title: entry.title,
        lines: lines.length,
        first: first + 1,
        last: first + shown.split("\n").length,
        edits: edits.map(({ label, preview }) => ({ label, preview })),
        html: compact(html),
      }
    }),
  )
}

// Each sample is what the live endpoint or CLI returns. An ellipsis marks a cut.
const AGENT_SAMPLES = [
  {
    id: "mcp",
    title: "MCP server",
    lead: "Give your agent one address.",
    body: "It can search for components and read their source.",
    command: "https://www.honestui.com/mcp",
    links: [
      { label: "Endpoint", href: "/mcp" },
      { label: "Server card", href: "/mcp/server-card" },
    ],
    lang: "ts",
    code: `// Find it
list_registry_items({ query: "switch" })

{
  "items": [
    { "name": "switch", "type": "registry:ui" },
    { "name": "switch-card", "type": "registry:example" },
    { "name": "switch-form", "type": "registry:example" },
    …
  ]
}

// Read the source
get_registry_item({ name: "switch" })`,
  },
  {
    id: "api",
    title: "REST API",
    lead: "Get any component as JSON.",
    body: "Its source, its packages, and where the file goes.",
    command: "curl https://www.honestui.com/api/v1/registry/switch",
    links: [
      { label: "API index", href: "/api/v1" },
      { label: "OpenAPI", href: "/openapi.json" },
    ],
    lang: "json",
    code: `{
  "name": "switch",
  "type": "registry:ui",
  "files": [
    {
      "path": "switch.tsx",
      "type": "registry:ui",
      "content": "\\"use client\\"…",
      "target": "components/ui/switch.tsx"
    }
  ],
  "dependencies": [
    "@base-ui/react"
  ]
}`,
  },
  {
    id: "cli",
    title: "CLI",
    lead: "See every change before it’s made.",
    body: "Remove --dry-run when it looks right.",
    command: "npx honestui@latest add switch --dry-run",
    links: [{ label: "npm package", href: "https://www.npmjs.com/package/honestui" }],
    lang: "text",
    code: `┌ honestui add switch (dry run)
│
├ Files (1) +1 new
│ + components/ui/switch.tsx  create
│
├ Dependencies (1)
│ + @base-ui/react
│
│ 1 file, 1 dep
│
│ Run with --diff to view changes.
│ Run with --view to view file contents.
└ Run without --dry-run to apply.`,
  },
  {
    id: "markdown",
    title: "Markdown",
    lead: "Read any guide as Markdown.",
    body: "Add .md to its address to get just the text.",
    command: "curl https://www.honestui.com/docs/components/switch.md",
    links: [
      { label: "llms.txt", href: "/llms.txt" },
      { label: "Agent skill", href: "/skill.md" },
    ],
    lang: "md",
    code: `# Switch

> Turn a setting on or off and show its current state.

Source: https://www.honestui.com/docs/components/switch

…

## Overview [#overview]

Use Switch for a single on/off setting whose state
is worth showing at a glance: feature flags,
notification preferences, privacy modes. …`,
  },
] as const

export async function getAgentSamples(): Promise<AgentSample[]> {
  return Promise.all(
    AGENT_SAMPLES.map(async ({ lang, code, ...sample }) => ({
      ...sample,
      html: compact(await highlightCode(code, lang, { showLineNumbers: false })),
    })),
  )
}

// Guides and setup pages that are not an item in their collection.
const NOT_ITEMS =
  /^(index|meta|figma|installation|density|foundation|generative|honesty|ui|data-status|chart-config)(\.|$)/

/** Counts the documented items of a collection, so the page never overstates. */
async function countDocs(collection: string) {
  const entries = await readdir(path.join(DOCS_DIR, collection))
  return entries.filter((entry) => !entry.startsWith(".") && !NOT_ITEMS.test(entry)).length
}

// Counted from the honestui/icons index (each style variant is its own export).
export const ICON_COUNT = "4,084"

export async function getCollections(): Promise<Collection[]> {
  const [components, product, ai, charts, animated, shaders] = await Promise.all(
    ["components", "product", "ai", "charts", "animated", "shaders"].map(countDocs),
  )

  return [
    { id: "components", name: "Components", count: String(components), href: "/docs/component-guide", description: "Buttons, forms, menus, dialogs, and the rest of the basics." },
    { id: "product", name: "Product blocks", count: String(product), href: "/docs/product", description: "Data tables, filters, file uploads, and permission settings." },
    { id: "ai", name: "AI components", count: String(ai), href: "/docs/ai", description: "Chat threads, plans, approvals, and tool calls." },
    { id: "marketing", name: "Marketing sections", count: String(MARKETING_BLOCKS.length), href: "/docs/marketing", description: "Heroes, pricing, FAQs, and other sections for your site." },
    { id: "charts", name: "Charts", count: String(charts), href: "/docs/charts", description: "Line, bar, pie, and more, with marks for forecasts and missing data." },
    { id: "animated", name: "Animations", count: String(animated), href: "/docs/animated", description: "Number tickers, text reveals, docks, and other small moments." },
    { id: "shaders", name: "Shaders", count: String(shaders), href: "/docs/shaders", description: "Animated backgrounds and effects, like the wave on this page." },
    { id: "icons", name: "Icons", count: ICON_COUNT, href: "/docs/icons", description: "Icons for actions, status, and everyday objects, counting every style." },
  ]
}

/** What npm publishes about the package. Left off the page when npm is unreachable. */
export async function getRecord() {
  const get = async (url: string) => {
    const response = await fetch(url, { next: { revalidate: 86_400 }, signal: AbortSignal.timeout(5_000) })
    if (!response.ok) throw new Error(`${url} returned ${response.status}`)
    return response.json()
  }

  try {
    const [month, meta] = await Promise.all([
      get("https://api.npmjs.org/downloads/point/last-month/honestui") as Promise<{ downloads: number }>,
      get("https://registry.npmjs.org/honestui") as Promise<{
        versions: Record<string, unknown>
        time: { created: string }
      }>,
    ])
    return {
      downloads: month.downloads.toLocaleString("en-US"),
      releases: Object.keys(meta.versions).length,
      since: new Date(meta.time.created).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    }
  } catch {
    return null
  }
}

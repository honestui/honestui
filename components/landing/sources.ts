import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import { ICON_COUNT as catalogIconCount } from "@/globals/constants/icon-categories"
import type { Address } from "@/components/landing/agent-addresses"
import type { Collection } from "@/components/landing/collection-wall"
import { EDITS } from "@/components/landing/edits"
import { FOLD_END, FOLD_START, pack } from "@/components/landing/packed-code"
import type { SourceItem } from "@/components/landing/source-viewer"
import { exampleId, HONEST_UI_EXAMPLES } from "@/lib/examples"
import { highlightCode } from "@/lib/highlight-code"
import { MARKETING_BLOCKS } from "@/lib/marketing/catalog"

const UI_DIR = path.join(process.cwd(), "components", "ui")
const EXAMPLES_DIR = path.join(process.cwd(), "components", "examples")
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
const FOLD_FROM = 88
const FOLD_MIN = 18
/** How much of a long string shows before it folds. */
const FOLD_LEAD = 64

/**
 * Marks the long runs inside class strings so the viewer can fold them, the way
 * an editor does. Nothing is removed: the folded text is still in the page, and
 * one button shows it. Classes an edit touches always stay visible.
 */
function fold(source: string, kept: readonly string[]) {
  return source.replace(/"([^"\n]+)"/g, (literal, text: string) => {
    if (text.length < FOLD_FROM || !/[\s[(]/.test(text)) return literal
    const keep = Array<boolean>(text.length).fill(false)
    // Whole classes only, and always at least the first: "…" alone says nothing.
    const fits = text.lastIndexOf(" ", FOLD_LEAD)
    const lead = fits > 0 ? fits : text.indexOf(" ")
    if (lead > 0) keep.fill(true, 0, lead)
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
    // The region around it already scrolls with the keyboard.
    .replace(/(<pre[^>]*?) tabindex="0"/, "$1")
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

// The homepage order, tab labels and source excerpts. Names, links and
// descriptions come from the same examples as the documentation gallery.
const APP_SOURCES = [
  { id: "calendar", label: "Calendar", file: "views.tsx", from: "export function TimeGrid" },
  { id: "ai-chat", label: "AI Chat", file: "message.tsx", from: "export function Moodboard" },
  { id: "file-manager", label: "File Manager", file: "items.tsx", from: "export function DriveItem" },
  { id: "mail", label: "Mail", file: "reader.tsx", from: "export function Reader" },
  { id: "recto", label: "Landing page", file: "index.tsx", from: "export function RectoLandingPage" },
  { id: "analytics-dashboard", label: "Analytics", file: "index.tsx", from: "export function AnalyticsDashboard" },
]
const APP_LINES = 36

export type AppSource = { path: string; first: number; html: string }

export async function getAppExamples() {
  return Promise.all(
    APP_SOURCES.map(async ({ id, label, file, from }) => {
      const example = HONEST_UI_EXAMPLES.find((entry) => exampleId(entry) === id)
      if (!example) throw new Error(`Unknown example: ${id}`)
      const source = await readFile(path.join(EXAMPLES_DIR, id, file), "utf8")
      const lines = source.split("\n")
      const first = lines.findIndex((line) => line.startsWith(from))
      if (first < 0) throw new Error(`Missing source excerpt for ${id}: ${from}`)
      const shown = lines.slice(first, first + APP_LINES).join("\n")
      const html = compact(await highlightCode(fold(shown, []), "tsx", { showLineNumbers: false }))
      return {
        id,
        label,
        name: example.name,
        description: `${example.description}.`,
        href: example.previewHref,
        alt: example.previewImageAlt,
        source: { path: `${id}/${file}`, first: first + 1, html },
      }
    }),
  )
}

export const ADDRESSES: Address[] = [
  {
    id: "mcp",
    title: "MCP server",
    body: "One address your agent can search and read from.",
    command: "https://www.honestui.com/mcp",
    link: { label: "Server card", href: "/mcp/server-card" },
  },
  {
    id: "api",
    title: "REST API",
    body: "Any component as JSON, with its source and packages.",
    command: "curl https://www.honestui.com/api/v1/registry/switch",
    link: { label: "OpenAPI", href: "/openapi.json" },
  },
  {
    id: "cli",
    title: "CLI",
    body: "Every change shown before it’s made.",
    command: "npx honestui@latest add switch --dry-run",
    link: { label: "npm package", href: "https://www.npmjs.com/package/honestui" },
  },
  {
    id: "markdown",
    title: "Markdown",
    body: "Any guide as text. Add .md to its address.",
    command: "curl https://www.honestui.com/docs/components/switch.md",
    link: { label: "llms.txt", href: "/llms.txt" },
  },
]

// Guides and setup pages that are not an item in their collection.
const NOT_ITEMS =
  /^(index|meta|figma|installation|density|foundation|generative|honesty|ui|data-status|chart-config)(\.|$)/

/** Counts the documented items of a collection, so the page never overstates. */
async function countDocs(collection: string) {
  const entries = await readdir(path.join(DOCS_DIR, collection))
  return entries.filter((entry) => !entry.startsWith(".") && !NOT_ITEMS.test(entry)).length
}

export const ICON_COUNT = catalogIconCount.toLocaleString("en-US")

export async function getCollections(): Promise<Collection[]> {
  const [components, product, ai, charts, animated, shaders] = await Promise.all(
    ["components", "product", "ai", "charts", "animated", "shaders"].map(countDocs),
  )

  return [
    { id: "components", name: "Components", count: String(components), href: "/docs/component-guide", description: "Buttons, forms, menus, dialogs, and the rest of the basics." },
    { id: "shaders", name: "Shaders", count: String(shaders), href: "/docs/shaders", description: "Animated backgrounds, like this page’s wave." },
    { id: "ai", name: "AI components", count: String(ai), href: "/docs/ai", description: "Chat threads, plans, approvals, and tool calls." },
    { id: "charts", name: "Charts", count: String(charts), href: "/docs/charts", description: "Line, bar, pie, and more, with marks for forecasts and missing data." },
    { id: "animated", name: "Animations", count: String(animated), href: "/docs/animated", description: "Number tickers, text reveals, and docks." },
    { id: "product", name: "Product blocks", count: String(product), href: "/docs/product", description: "Data tables, filters, schedules, and permission settings." },
    { id: "marketing", name: "Marketing sections", count: String(MARKETING_BLOCKS.length), href: "/docs/marketing", description: "Heroes, pricing, FAQs, and other sections for your site." },
    { id: "icons", name: "Icons", count: ICON_COUNT, href: "/docs/icons", description: "Icons for actions, status, and everyday objects, counting every style." },
  ]
}

/** Counted from the files, so the number is the one in the repository. */
export async function countTests() {
  const dir = path.join(process.cwd(), "tests", "e2e")
  const names = (await readdir(dir, { recursive: true })).filter((name) => name.endsWith(".spec.ts"))
  const files = await Promise.all(names.map((name) => readFile(path.join(dir, name), "utf8")))
  return files.reduce((sum, file) => sum + (file.match(/^\s*test\(/gm)?.length ?? 0), 0)
}

/** What npm publishes about the package. Left off the page when npm is unreachable. */
export async function getRecord() {
  try {
    const response = await fetch("https://registry.npmjs.org/honestui", {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) throw new Error(`npm returned ${response.status}`)
    const meta = (await response.json()) as { versions: Record<string, unknown>; time: Record<string, string>; "dist-tags": { latest: string } }
    const { latest } = meta["dist-tags"]
    const date = (time: string, parts: Intl.DateTimeFormatOptions) =>
      new Date(time).toLocaleDateString("en-US", { ...parts, timeZone: "UTC" })
    return {
      releases: Object.keys(meta.versions).length,
      since: date(meta.time.created, { month: "long", year: "numeric" }),
      latest,
      updated: date(meta.time[latest], { month: "long", day: "numeric" }),
    }
  } catch {
    return null
  }
}

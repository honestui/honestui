"use client"

import * as React from "react"

import { WebPreview, type WebPreviewLog } from "@/registry/honest-ai/ai/web-preview"
import { useWebPreviewDocument } from "@/registry/honest-ai/lib/web-preview-document"

const origin = "http://localhost:5173"

const wrap = (title: string, body: string) => `
<style>
  main { padding: 28px; }
  h1 { font-size: 24px; margin: 8px 0 4px; font-weight: 580; letter-spacing: -.035em; }
  p, span { color: #5f6270; }
  span { font-size: 13px; }
  @media (prefers-color-scheme: dark) {
    body { background: #18191b; color: #fbfbfb; }
    p, span { color: #b6b6bd; }
  }
</style>
<main aria-label="Workspace preview"><span>Folio / Workspace</span><h1>${title}</h1><p>${body}</p></main>`

const pages: Record<string, string> = {
  [`${origin}/`]: wrap("Home", "Everything that needs your attention today."),
  [`${origin}/invoices`]: wrap("Invoices", "24 open, 7 overdue."),
}

const logs: WebPreviewLog[] = [
  { level: "info", time: "12:04:31", message: "[vite] connected." },
  { level: "warn", time: "12:04:32", message: "Slow request: GET /api/invoices took 2.1 s" },
  { level: "error", time: "12:04:33", message: "GET /api/totals 500 (Internal Server Error)" },
]

/** No server runs here. The two pages are sample HTML, and the app keeps its own list of visited addresses. */
export default function WebPreviewHistory() {
  const [visited, setVisited] = React.useState([`${origin}/`, `${origin}/invoices`])
  const [index, setIndex] = React.useState(1)
  const url = visited[index]
  const srcDoc = useWebPreviewDocument(pages[url] ?? wrap("Not found", "Try http://localhost:5173/invoices."))

  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url={url}
        title="App preview"
        showOpenInNewTab={false}
        srcDoc={srcDoc}
        height={180}
        onNavigate={(next) => {
          setVisited((current) => [...current.slice(0, index + 1), next])
          setIndex(index + 1)
        }}
        canGoBack={index > 0}
        canGoForward={index < visited.length - 1}
        onBack={() => setIndex(index - 1)}
        onForward={() => setIndex(index + 1)}
        logs={logs}
        defaultConsoleOpen
      />
    </div>
  )
}

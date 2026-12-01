"use client"

import * as React from "react"

import { WebPreview, type WebPreviewLog } from "@/registry/honest-ai/ai/web-preview"

const origin = "http://localhost:5173"

const wrap = (title: string, body: string) => `<!doctype html>
<html>
  <head>
    <style>
      body { margin: 0; padding: 32px; font: 14px/1.5 system-ui, sans-serif; color: #18181b; background: #fafafa; }
      h1 { margin: 0 0 8px; font-size: 22px; }
      p { margin: 0; color: #52525b; }
    </style>
  </head>
  <body><main aria-label="${title}"><h1>${title}</h1><p>${body}</p></main></body>
</html>`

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

  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url={url}
        title="App preview"
        srcDoc={pages[url] ?? wrap("Not found", "Try http://localhost:5173/invoices.")}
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

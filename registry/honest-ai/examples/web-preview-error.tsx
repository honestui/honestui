"use client"

import * as React from "react"

import { WebPreview } from "@/registry/honest-ai/ai/web-preview"
import { useWebPreviewDocument } from "@/registry/honest-ai/lib/web-preview-document"

const page = `
<style>
  main { min-height: 100vh; display: grid; align-content: center; justify-items: center; gap: 6px; padding: 16px; }
  h1 { font-size: 26px; line-height: 1.2; font-weight: 560; letter-spacing: -.035em; }
  p { color: #626775; }
  @media (prefers-color-scheme: dark) {
    body { background: #18191b; color: #fbfbfb; }
    p { color: #b6b6bd; }
  }
</style>
<main aria-label="Checkout"><p>Invoice 0284</p><h1>$1,284.37</h1><p>Payment received</p></main>`

export default function WebPreviewError() {
  const [failed, setFailed] = React.useState(true)
  const srcDoc = useWebPreviewDocument(page)

  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url="http://localhost:5173/checkout"
        title="Checkout page preview"
        showOpenInNewTab={false}
        srcDoc={failed ? "" : srcDoc}
        status={failed ? "error" : undefined}
        onReload={() => setFailed(false)}
        error="The dev server stopped responding on port 5173."
        height={240}
      />
    </div>
  )
}

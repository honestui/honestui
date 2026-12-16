"use client"

import { WebPreview } from "@/registry/honest-ai/ai/web-preview"
import { useWebPreviewDocument } from "@/registry/honest-ai/lib/web-preview-document"

const page = `
<style>
  main { padding: 20px; }
  header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  h1 { font-size: 23px; font-weight: 600; letter-spacing: -.035em; }
  span { font-size: 13px; color: #666974; }
  .grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); }
  article { padding: 14px; border: 1px solid #e7e8eb; border-radius: 12px; box-shadow: 0 1px 3px #1b27400a; }
  strong { display: block; margin-top: 8px; font-size: 26px; font-weight: 540; letter-spacing: -.03em; line-height: 1; }
  .overdue { color: #ad3912; }
  @media (prefers-color-scheme: dark) {
    body { background: #18191b; color: #fbfbfb; }
    article { border-color: #34353b; }
    span { color: #b6b6bd; }
    .overdue { color: #ffac87; }
  }
</style>
<main aria-label="Invoice totals">
  <header><h1>Invoices</h1><span>March</span></header>
  <div class="grid">
    <article><span>Open</span><strong>24</strong></article>
    <article><span>Overdue</span><strong class="overdue">7</strong></article>
    <article><span>Paid this year</span><strong>1,204</strong></article>
    <article><span>Drafts</span><strong>12</strong></article>
  </div>
</main>`

export default function WebPreviewDeviceExample() {
  const srcDoc = useWebPreviewDocument(page)

  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url="http://localhost:5173/invoices"
        title="Invoices page preview"
        showOpenInNewTab={false}
        srcDoc={srcDoc}
        defaultDevice="mobile"
        height={300}
      />
    </div>
  )
}

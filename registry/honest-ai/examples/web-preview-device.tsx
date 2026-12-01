import { WebPreview } from "@/registry/honest-ai/ai/web-preview"

const page = `<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { margin: 0; padding: 20px; font: 14px/1.5 system-ui, sans-serif; color: #18181b; background: #fafafa; }
      h1 { margin: 0 0 16px; font-size: 20px; }
      .grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); }
      .card { padding: 14px; border: 1px solid #e4e4e7; border-radius: 10px; background: #fff; }
      .card b { display: block; font-size: 18px; }
      .card span { color: #52525b; }
    </style>
  </head>
  <body>
    <main aria-label="Invoice totals"><h1>Invoices</h1>
    <div class="grid">
      <div class="card"><b>24</b><span>Open</span></div>
      <div class="card"><b>7</b><span>Overdue</span></div>
      <div class="card"><b>1,204</b><span>Paid this year</span></div>
    </div>
  </main></body>
</html>`

export default function WebPreviewDeviceExample() {
  return (
    <div className="w-full max-w-2xl min-w-0">
      <WebPreview
        url="http://localhost:5173/invoices"
        title="Invoices page preview"
        srcDoc={page}
        defaultDevice="mobile"
        height={320}
      />
    </div>
  )
}

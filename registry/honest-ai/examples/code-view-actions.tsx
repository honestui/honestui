"use client"

import * as React from "react"
import { Download as DownloadIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { CodeView } from "@/registry/honest-ai/ai/code-view"

const filename = "monthly-revenue.sql"

const query = `select date_trunc('month', paid_at) as month, customer_region, sum(amount) as revenue
from invoices
where status = 'paid' and paid_at >= date '2026-01-01' and paid_at < date '2027-01-01'
group by month, customer_region
order by month, revenue desc`

export default function CodeViewActionsExample() {
  const download = () => {
    const url = URL.createObjectURL(new Blob([query], { type: "text/plain" }))
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="w-full max-w-lg min-w-0">
      <CodeView
        filename={filename}
        code={query}
        actions={
          <Button variant="ghost" size="icon-sm" aria-label="Download" title="Download" onClick={download}>
            <DownloadIcon aria-hidden="true" />
          </Button>
        }
      />
    </div>
  )
}

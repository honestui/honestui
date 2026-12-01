"use client"

import { FilterTable } from "@/registry/honest-ai/ai/filter-table"

type Approval = { id: string; request: string; agent: string; isApproved: boolean }

// Sample approvals.
const sampleApprovals: Approval[] = [
  { id: "a1", request: "Refund order #48213", agent: "Billing agent", isApproved: true },
  { id: "a2", request: "Email 212 customers", agent: "Outreach agent", isApproved: true },
]

export default function FilterTableEmptyExample() {
  return (
    <div className="w-full max-w-lg min-w-0">
      <FilterTable
        label="Approvals"
        rows={sampleApprovals}
        getRowId={(row) => row.id}
        defaultActiveFilter="waiting"
        emptyMessage="Nothing is waiting for you."
        columns={[
          { id: "request", header: "Request", cell: (row) => row.request },
          { id: "agent", header: "Agent", cell: (row) => row.agent },
        ]}
        filters={[
          { id: "waiting", label: "Waiting", matches: (row) => !row.isApproved },
          { id: "approved", label: "Approved", matches: (row) => row.isApproved },
        ]}
      />
    </div>
  )
}

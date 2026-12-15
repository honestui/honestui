"use client"

import * as React from "react"

import { PasteTableSampleButton } from "@/registry/default/examples/paste-table-sample-button"
import {
  PasteTable,
  type PasteTableColumn,
} from "@/registry/default/product/paste-table/paste-table"

const columns: PasteTableColumn[] = [
  { key: "name", label: "Name", required: true },
  { key: "team", label: "Team" },
]

const sampleRows = [
  ["Name", "Team"],
  ["Ana Ruiz", "Support"],
  ["Li Wei", "Sales"],
  ["Sam Cole", "Design"],
]

export default function PasteTableLimit() {
  const [count, setCount] = React.useState(0)
  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-[var(--hui-space-4)]">
      <PasteTableSampleButton
        rows={sampleRows}
        title="Invite teammates"
        description="Three sample rows, one more than this table accepts."
      />
      <PasteTable
        aria-label="Invite teammates"
        columns={columns}
        maxRows={2}
        onImport={(rows) => setCount(rows.length)}
      />
      <p role="status" className="m-0 text-xs text-[var(--hui-color-foreground-base-secondary)]">
        {count > 0 && `Imported ${count} ${count === 1 ? "row" : "rows"} in this preview.`}
      </p>
    </div>
  )
}

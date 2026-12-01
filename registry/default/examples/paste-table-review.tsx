"use client"

import * as React from "react"

import {
  PasteTable,
  type PasteTableColumn,
} from "@/registry/default/product/paste-table/paste-table"

const columns: PasteTableColumn[] = [
  { key: "item", label: "Item", required: true },
  { key: "quantity", label: "Quantity", type: "number", required: true },
  { key: "due", label: "Due", type: "date", dateOrder: "dmy" },
]

// The last heading matches no field, so it starts as "Do not import".
const rows = [
  ["Item", "Due", "Boxes"],
  ["Desk lamp", "14/03/2026", "12"],
  ["Monitor arm", "31/02/2026", "4"],
  ["", "02/04/2026", "30"],
]

export default function PasteTableReview() {
  const [imported, setImported] = React.useState(0)

  return (
    <div className="flex w-full max-w-3xl min-w-0 flex-col gap-[var(--hui-space-3)]">
      <PasteTable
        aria-label="Import stock"
        columns={columns}
        defaultRows={rows}
        onImport={(received) => setImported(received.length)}
      />
      {imported > 0 && (
        <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
          The page received {imported} {imported === 1 ? "row" : "rows"}.
        </p>
      )}
    </div>
  )
}

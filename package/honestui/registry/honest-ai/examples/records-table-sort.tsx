"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  RecordsTable,
  type RecordsTableRow,
  type RecordsTableSort,
} from "@/registry/honest-ai/ai/records-table"

// Sample records.
const suppliers = [
  { id: "a", name: "Northwind Dairy", open: 2, risk: "Low" },
  { id: "b", name: "Harbor Paper Co.", open: 7, risk: "High" },
  { id: "c", name: "Ridge Tooling", open: 0, risk: "Low" },
]

export default function RecordsTableSortExample() {
  const [sort, setSort] = React.useState<RecordsTableSort>({ columnId: "open", direction: "descending" })
  const [onlyOpen, setOnlyOpen] = React.useState(false)

  const rows = suppliers
    .filter((supplier) => !onlyOpen || supplier.open > 0)
    .sort((a, b) => {
      const order =
        sort.columnId === "open"
          ? a.open - b.open
          : sort.columnId === "risk"
            ? a.risk.localeCompare(b.risk)
            : a.name.localeCompare(b.name)
      return sort.direction === "ascending" ? order : -order
    })
    .map(
      (supplier): RecordsTableRow => ({
        id: supplier.id,
        name: supplier.name,
        cells: { name: supplier.name, open: supplier.open },
        generated: { risk: { status: "done", value: supplier.risk } },
      })
    )

  return (
    <div className="w-full max-w-xl min-w-0">
      <RecordsTable
        label="Suppliers"
        columns={[
          { id: "name", header: "Supplier" },
          { id: "open", header: "Open invoices", align: "end" },
          { id: "risk", header: "Payment risk", isGenerated: true },
        ]}
        rows={rows}
        sort={sort}
        onSortChange={(columnId) =>
          setSort((current) => ({
            columnId,
            direction:
              current.columnId === columnId && current.direction === "ascending" ? "descending" : "ascending",
          }))
        }
        toolbar={
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={onlyOpen}
            onClick={() => setOnlyOpen((current) => !current)}
          >
            {onlyOpen ? "Show all suppliers" : "Hide suppliers with no invoices"}
          </Button>
        }
      />
    </div>
  )
}

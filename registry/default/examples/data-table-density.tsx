"use client"

import * as React from "react"

import {
  DataTable,
  type DataTableDensity,
  type DataTableProps,
} from "@/registry/default/product/data-table/data-table"
import { Button } from "@/registry/default/ui/button"

type Job = {
  id: string
  name: string
  queue: string
  duration: string
}

const jobs: Job[] = [
  { id: "1", name: "Send invoices", queue: "billing", duration: "2.4 s" },
  { id: "2", name: "Rebuild search index", queue: "search", duration: "48.1 s" },
  { id: "3", name: "Import contacts", queue: "imports", duration: "12.7 s" },
  { id: "4", name: "Expire sessions", queue: "auth", duration: "0.9 s" },
]

const columns: DataTableProps<Job>["columns"] = [
  { accessorKey: "name", header: "Job", enableSorting: false },
  { accessorKey: "queue", header: "Queue", enableSorting: false },
  {
    accessorKey: "duration",
    header: "Duration",
    enableSorting: false,
    meta: { align: "right" },
  },
]

const densities: DataTableDensity[] = ["compact", "default", "comfortable"]

export default function DataTableDensityExample() {
  const [density, setDensity] = React.useState<DataTableDensity>("compact")

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-[var(--hui-space-3)]">
      <div
        role="group"
        aria-label="Choose row density"
        className="flex flex-wrap gap-[var(--hui-space-1)]"
      >
        {densities.map((value) => (
          <Button
            className="pointer-coarse:min-h-[44px] pointer-coarse:after:hidden"
            key={value}
            variant={density === value ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={density === value}
            onClick={() => setDensity(value)}
          >
            {value[0].toUpperCase() + value.slice(1)}
          </Button>
        ))}
      </div>
      <DataTable
        columns={columns}
        data={jobs}
        caption="Jobs"
        density={density}
        getRowId={(row) => row.id}
      />
    </div>
  )
}

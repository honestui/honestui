"use client"

import * as React from "react"

import {
  DataTable,
  type DataTableProps,
} from "@/registry/default/product/data-table/data-table"
import {
  FilterBar,
  type FilterValue,
} from "@/registry/default/product/filter-bar/filter-bar"
import { matchesOrder, SAMPLE_ORDERS, STATUS_OPTIONS } from "./filter-bar-example-data"

type Order = (typeof SAMPLE_ORDERS)[number]

const columns: DataTableProps<Order>["columns"] = [
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "category", header: "Category" },
  {
    accessorKey: "amount",
    header: "Amount",
    meta: { align: "right" as const, label: "Amount" },
    cell: ({ row }) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(row.original.amount),
  },
]

export default function FilterBarDataTable() {
  const [filters, setFilters] = React.useState<FilterValue[]>([])

  const rows = React.useMemo(
    () => SAMPLE_ORDERS.filter((order) => matchesOrder(order, filters)),
    [filters]
  )

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <FilterBar
        filters={[
          {
            key: "status",
            label: "Status",
            type: "multi-select",
            options: STATUS_OPTIONS,
          },
          {
            key: "customer",
            label: "Customer",
            type: "text",
            meta: { placeholder: "Search customer..." },
          },
          { key: "amount", label: "Amount", type: "number", meta: { prefix: "$" } },
        ]}
        value={filters}
        onValueChange={setFilters}
      />
      <p aria-live="polite" className="text-xs tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
        {rows.length} of {SAMPLE_ORDERS.length} orders
      </p>
      <DataTable columns={columns} data={rows} caption="Orders" />
    </div>
  )
}

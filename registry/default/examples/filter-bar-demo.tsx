"use client"

import * as React from "react"

import {
  FilterBar,
  type FilterValue,
} from "@/registry/default/product/filter-bar/filter-bar"
import {
  CREATED_PRESETS,
  CATEGORY_OPTIONS,
  STATUS_OPTIONS,
  matchesOrder,
  SAMPLE_ORDERS,
} from "./filter-bar-example-data"

const orders = [
  ...SAMPLE_ORDERS,
  { ...SAMPLE_ORDERS[1], id: "o-1011", customer: "Northwind Labs", category: "Design", amount: 840 },
  { ...SAMPLE_ORDERS[2], id: "o-1012", customer: "Keystone Studio", category: "Design", amount: 1250 },
]
const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

function withCounts(options: typeof STATUS_OPTIONS, key: "status" | "category") {
  return options.map((option) => ({
    ...option,
    count: orders.filter((order) => order[key].toLowerCase() === option.value).length,
  }))
}

const statuses = withCounts(STATUS_OPTIONS, "status")
const categories = withCounts(CATEGORY_OPTIONS, "category")

/**
 * The default HonestUI setup: Status with counts, a searchable Category
 * list, a Created range, and an Amount field. Results respond on every
 * selection because mode stays instant.
 */
export default function FilterBarDemo() {
  const [value, setValue] = React.useState<FilterValue[]>([
    { key: "status", operator: "is", value: ["active", "pending"] },
    { key: "category", operator: "is", value: ["design"] },
    {
      key: "created",
      operator: "between",
      value: CREATED_PRESETS[1].value(),
    },
  ])

  const visible = orders.filter((order) => matchesOrder(order, value))

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">Orders</span>
        <span role="status" className="text-xs tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
          {visible.length} of {orders.length} orders
        </span>
      </div>
      <FilterBar
        filters={[
          {
            key: "status",
            label: "Status",
            type: "multi-select",
            options: statuses,
          },
          {
            key: "category",
            label: "Category",
            type: "multi-select",
            searchable: true,
            options: categories,
          },
          {
            key: "created",
            label: "Created",
            type: "date-range",
            meta: { datePresets: CREATED_PRESETS },
          },
          { key: "amount", label: "Amount", type: "number", meta: { prefix: "$" } },
        ]}
        value={value}
        onValueChange={setValue}
      />
      <div className="overflow-hidden rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel)] shadow-[var(--hui-shadow-soft)]">
        {visible.length ? (
          <ul
            aria-label="Matching orders"
            tabIndex={visible.length > 4 ? 0 : undefined}
            className="m-0 max-h-60 list-none divide-y divide-[var(--hui-color-border-base-primary)] overflow-auto p-0"
          >
            {visible.map((order) => (
              <li key={order.id} className="flex min-h-14 items-center gap-3 px-4 py-2 text-[13px]">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">{order.customer}</span>
                  <span className="text-xs text-[var(--hui-color-foreground-base-secondary)]">
                    {order.category} · {order.status}
                  </span>
                </span>
                <span className="font-medium tabular-nums">{amount.format(order.amount)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 px-4 py-8 text-center text-sm text-[var(--hui-color-foreground-base-secondary)]">
            No orders match these filters.
          </p>
        )}
      </div>
    </div>
  )
}

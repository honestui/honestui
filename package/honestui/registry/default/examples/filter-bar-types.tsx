"use client"

import * as React from "react"

import {
  FilterBar,
  type FilterDefinition,
  type FilterValue,
} from "@/registry/default/product/filter-bar/filter-bar"

const filters: FilterDefinition[] = [
  {
    key: "plan",
    label: "Plan",
    type: "select",
    options: [
      { label: "Free", value: "free" },
      { label: "Pro", value: "pro" },
      { label: "Business", value: "business" },
    ],
  },
  { key: "renews", label: "Renews", type: "date" },
  { key: "verified", label: "Verified", type: "boolean" },
  {
    key: "archived",
    label: "Archived",
    type: "boolean",
    meta: { booleanStyle: "switch" },
  },
]

export default function FilterBarTypes() {
  const [value, setValue] = React.useState<FilterValue[]>([
    { key: "plan", operator: "is", value: "pro" },
    { key: "renews", operator: "on", value: new Date(2026, 7, 14) },
    { key: "verified", operator: "is", value: true },
    { key: "archived", operator: "is", value: false },
  ])

  return (
    <div className="w-full max-w-md min-w-0">
      <FilterBar
        filters={filters}
        value={value}
        onValueChange={setValue}
        valuesDisplay="wrap"
      />
    </div>
  )
}

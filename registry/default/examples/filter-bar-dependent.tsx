"use client"

import * as React from "react"

import {
  FilterBar,
  type FilterDefinition,
  type FilterValue,
} from "@/registry/default/product/filter-bar/filter-bar"

const regions: Record<string, { label: string; value: string }[]> = {
  ca: [
    { label: "British Columbia", value: "bc" },
    { label: "Ontario", value: "on" },
    { label: "Quebec", value: "qc" },
  ],
  us: [
    { label: "California", value: "california" },
    { label: "New York", value: "new-york" },
    { label: "Texas", value: "texas" },
  ],
}

function countryOf(value: FilterValue[]) {
  const entry = value.find((item) => item.key === "country")
  return entry ? String(entry.value) : undefined
}

export default function FilterBarDependent() {
  const [value, setValue] = React.useState<FilterValue[]>([])
  const country = countryOf(value)

  const filters = React.useMemo<FilterDefinition[]>(
    () => [
      {
        key: "country",
        label: "Country",
        type: "select",
        operators: ["is"],
        options: [
          { label: "Canada", value: "ca" },
          { label: "United States", value: "us" },
        ],
      },
      {
        key: "region",
        label: "Region",
        type: "multi-select",
        options: country ? regions[country] : [],
        disabled: !country,
        disabledReason: country ? undefined : "Choose a country first.",
      },
    ],
    [country],
  )

  return (
    <div className="w-full max-w-md min-w-0">
      <FilterBar
        filters={filters}
        value={value}
        onValueChange={(next) =>
          setValue(
            countryOf(next) === country
              ? next
              : next.filter((entry) => entry.key !== "region"),
          )
        }
      />
    </div>
  )
}

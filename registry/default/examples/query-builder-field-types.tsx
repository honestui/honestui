"use client"

import * as React from "react"

import {
  QueryBuilder,
  type QueryField,
  type QueryGroup,
} from "@/registry/default/product/query-builder/query-builder"

const fields: QueryField[] = [
  { key: "customer", label: "Customer", type: "text" },
  {
    key: "plan",
    label: "Plan",
    type: "select",
    options: [
      { label: "Team", value: "team" },
      { label: "Business", value: "business" },
    ],
  },
  {
    key: "tags",
    label: "Tags",
    type: "multi-select",
    options: [
      { label: "Design", value: "design" },
      { label: "Legal", value: "legal" },
      { label: "Finance", value: "finance" },
    ],
  },
  { key: "amount", label: "Amount", type: "number", meta: { prefix: "$", min: 0 } },
  { key: "created", label: "Created", type: "date" },
  { key: "renewal", label: "Renewal", type: "date-range" },
  { key: "paid", label: "Paid", type: "boolean" },
]

const initialQuery: QueryGroup = {
  id: "types",
  kind: "group",
  combinator: "and",
  children: [
    { id: "t1", kind: "condition", field: "customer", operator: "contains", value: "Labs" },
    { id: "t2", kind: "condition", field: "plan", operator: "is", value: "business" },
    { id: "t3", kind: "condition", field: "tags", operator: "is", value: ["design", "legal"] },
    { id: "t4", kind: "condition", field: "amount", operator: "between", value: { min: 500, max: 2000 } },
    { id: "t5", kind: "condition", field: "created", operator: "after", value: "2026-09-01" },
    {
      id: "t6",
      kind: "condition",
      field: "renewal",
      operator: "between",
      value: { from: "2027-01-01", to: "2027-03-31" },
    },
    { id: "t7", kind: "condition", field: "paid", operator: "is", value: true },
    { id: "t8", kind: "condition", field: "customer", operator: "is-not-empty", value: "" },
  ],
}

export default function QueryBuilderFieldTypes() {
  const [query, setQuery] = React.useState(initialQuery)

  return (
    <div className="w-full max-w-3xl min-w-0">
      <QueryBuilder
        aria-label="One condition per field type"
        fields={fields}
        value={query}
        onValueChange={setQuery}
        maxDepth={0}
      />
    </div>
  )
}

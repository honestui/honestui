"use client"

import * as React from "react"

import {
  CsvColumnMapper,
  type CsvMapperField,
} from "@/registry/default/product/csv-column-mapper/csv-column-mapper"

const fields: CsvMapperField[] = [
  { key: "name", label: "Name", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "seats", label: "Seats", type: "integer" },
]

// "Reach them at" matches no field, so Email has no column. Seats holds words.
const headers = ["Name", "Reach them at", "Seats", "Fax"]
const rows = [
  ["Ana Ruiz", "ana@northwind.example", "ten", ""],
  ["Li Wei", "li.wei@contoso.example", "a few", ""],
  ["Sam Cole", "sam@fabrikam.example", "lots", ""],
]

export default function CsvColumnMapperProblems() {
  const [preview, setPreview] = React.useState<string[]>([])
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <CsvColumnMapper
        aria-label="Map columns from leads.csv"
        labels={{ title: "leads.csv" }}
        headers={headers}
        rows={rows}
        fields={fields}
        onConfirm={({ rows }) => setPreview(rows.map((row) => row.email))}
      />
      <p role="status" className="m-0 text-xs text-[var(--hui-color-foreground-base-secondary)] [overflow-wrap:anywhere]">
        {preview.length > 0 && `Last import · ${preview.join(", ")}`}
      </p>
    </div>
  )
}

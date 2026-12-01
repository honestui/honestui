"use client"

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

/** Nothing leaves the page: onConfirm does nothing here. */
export default function CsvColumnMapperProblems() {
  return (
    <CsvColumnMapper
      aria-label="Map columns from leads.csv"
      labels={{ title: "leads.csv" }}
      headers={headers}
      rows={rows}
      fields={fields}
      onConfirm={() => {}}
    />
  )
}

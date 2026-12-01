"use client"

import * as React from "react"

import {
  CsvColumnMapper,
  type CsvMapperField,
} from "@/registry/default/product/csv-column-mapper/csv-column-mapper"

const fields: CsvMapperField[] = [
  { key: "name", label: "Name", required: true },
  { key: "email", label: "Email", type: "email", required: true },
]

const headers = ["Name", "Email"]
const rows = [
  ["Ana Ruiz", "ana@northwind.example"],
  ["Li Wei", "li.wei@contoso.example"],
  ["Sam Cole", "sam@fabrikam.example"],
]

/** There is no server behind this preview. The first attempt is rejected on purpose. */
export default function CsvColumnMapperPending() {
  const attempts = React.useRef(0)
  const [message, setMessage] = React.useState("")

  async function importRows(count: number) {
    setMessage("")
    attempts.current += 1
    await new Promise((resolve) => window.setTimeout(resolve, 1200))
    setMessage(
      attempts.current === 1
        ? "The server could not be reached. Nothing was imported. Try again."
        : `Imported ${count} contacts.`
    )
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-[var(--hui-space-4)]">
      <CsvColumnMapper
        aria-label="Map columns from contacts.csv"
        labels={{ title: "contacts.csv", confirming: "Importing…" }}
        headers={headers}
        rows={rows}
        fields={fields}
        onConfirm={(result) => importRows(result.rows.length)}
      />
      <p
        role="status"
        className="m-0 min-h-[var(--hui-space-6)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
      >
        {message}
      </p>
    </div>
  )
}

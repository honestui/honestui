"use client"

import * as React from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type TableSortDirection,
} from "@/registry/default/ui/table"

type Column = "name" | "visits" | "conversion"

const pages = [
  { name: "Pricing", visits: 18240, conversion: 6.4 },
  { name: "Home", visits: 42110, conversion: 2.1 },
  { name: "Changelog", visits: 3980, conversion: 0.8 },
  { name: "Integrations", visits: 9615, conversion: 3.7 },
]

const count = new Intl.NumberFormat("en-US")

export default function TableSortable() {
  const [column, setColumn] = React.useState<Column>("visits")
  const [direction, setDirection] = React.useState<TableSortDirection>("desc")
  const rows = [...pages].sort((a, b) => {
    const order =
      column === "name" ? a.name.localeCompare(b.name) : a[column] - b[column]
    return direction === "asc" ? order : -order
  })
  const sortBy = (next: Column) => ({
    sort: column === next && direction,
    onSort: (nextDirection: TableSortDirection) => {
      setColumn(next)
      setDirection(nextDirection)
    },
  })

  return (
    <Table
      aria-label="Page performance"
      className="[--hui-density-cell-padding-inline:7px] @sm/performance:[--hui-density-cell-padding-inline:1rem]"
      containerClassName="@container/performance max-w-xl rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-soft)]"
    >
      <TableHeader>
        <TableRow>
          <TableHead scope="col" {...sortBy("name")}>Page</TableHead>
          <TableHead scope="col" className="text-end" {...sortBy("visits")}>
            Visits
          </TableHead>
          <TableHead scope="col" className="text-end" {...sortBy("conversion")}>
            <span className="@max-[18rem]/performance:sr-only">Conversion</span>
            <span aria-hidden="true" data-short="Conv." className="@[18rem]/performance:hidden before:content-[attr(data-short)]" />
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ name, visits, conversion }) => (
          <TableRow key={name}>
            <TableCell className="whitespace-nowrap">{name}</TableCell>
            <TableCell className="text-end tabular-nums">{count.format(visits)}</TableCell>
            <TableCell className="text-end tabular-nums">{conversion.toFixed(1)}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

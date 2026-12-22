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
    <Table aria-label="Page performance" containerClassName="max-w-xl rounded-[var(--hui-radius-3)] border-[0.5px]">
      <TableHeader>
        <TableRow>
          <TableHead scope="col" {...sortBy("name")}>Page</TableHead>
          <TableHead scope="col" className="text-end" {...sortBy("visits")}>
            Visits
          </TableHead>
          <TableHead scope="col" className="text-end" {...sortBy("conversion")}>
            Conversion
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ name, visits, conversion }) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
            <TableCell className="text-end tabular-nums">{count.format(visits)}</TableCell>
            <TableCell className="text-end tabular-nums">{conversion.toFixed(1)}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

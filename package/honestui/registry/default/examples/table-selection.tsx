"use client"

import * as React from "react"

import { Checkbox } from "@/registry/default/ui/checkbox"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const files = [
  { name: "Brand guidelines.pdf", size: "4.8 MB" },
  { name: "Homepage.fig", size: "12.1 MB" },
  { name: "Launch video.mp4", size: "86.0 MB" },
]

export default function TableSelection() {
  const [selected, setSelected] = React.useState(["Homepage.fig"])
  const allSelected = selected.length === files.length

  return (
    <div className="grid w-full max-w-md gap-3">
      <Table aria-label="Files">
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-8">
              <Checkbox
                className="align-middle"
                aria-label="Select all files"
                checked={allSelected}
                indeterminate={selected.length > 0 && !allSelected}
                onCheckedChange={(checked) =>
                  setSelected(checked ? files.map((file) => file.name) : [])
                }
              />
            </TableHead>
            <TableHead scope="col">Name</TableHead>
            <TableHead scope="col" className="text-end">
              Size
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map((file) => {
            const isSelected = selected.includes(file.name)
            return (
              <TableRow
                key={file.name}
                data-state={isSelected ? "selected" : undefined}
              >
                <TableCell>
                  <Checkbox
                    className="align-middle"
                    aria-label={`Select ${file.name}`}
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      setSelected((current) =>
                        checked
                          ? [...current, file.name]
                          : current.filter((name) => name !== file.name)
                      )
                    }
                  />
                </TableCell>
                <TableCell>{file.name}</TableCell>
                <TableCell className="text-end whitespace-nowrap tabular-nums">
                  {file.size}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <p className="text-sm text-muted-foreground" role="status">
        {selected.length} of {files.length} selected
      </p>
    </div>
  )
}

"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const invoices = [
  { id: "INV-1042", due: "Mar 4", amount: "$1,240.00" },
  { id: "INV-1043", due: "Mar 18", amount: "$180.00" },
  { id: "INV-1045", due: "Mar 22", amount: "$12,400.00" },
]

export default function TableEmpty() {
  const [showAll, setShowAll] = React.useState(false)

  return (
    <div className="grid w-full max-w-lg gap-3">
      <Table aria-label={showAll ? "All invoices" : "Overdue invoices"}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Due</TableHead>
            <TableHead scope="col" className="text-end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody hidden={showAll}>
          <TableRow>
            <TableCell colSpan={3} className="border-b-0 pt-8 pb-0 text-center">
              No overdue invoices.
            </TableCell>
          </TableRow>
        </TableBody>
        <TableBody hidden={!showAll}>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell>{invoice.id}</TableCell>
              <TableCell className="whitespace-nowrap">{invoice.due}</TableCell>
              <TableCell className="text-end whitespace-nowrap tabular-nums">{invoice.amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-center"
        onClick={() => setShowAll((current) => !current)}
      >
        {showAll ? "Show overdue only" : "Show all invoices"}
      </Button>
    </div>
  )
}

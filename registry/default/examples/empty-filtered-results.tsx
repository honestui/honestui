"use client"

import * as React from "react"
import { SearchX as SearchXIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const filters = ["All", "Paid", "Refunded"]

// Sample data for the demo.
const invoices = [
  { id: "INV-1042", customer: "Northwind Traders", status: "Paid" },
  { id: "INV-1043", customer: "Contoso Ltd", status: "Paid" },
  { id: "INV-1044", customer: "Fabrikam Inc", status: "Overdue" },
]

export default function EmptyFilteredResults() {
  const [filter, setFilter] = React.useState("Refunded")
  const visible = invoices.filter(
    (invoice) => filter === "All" || invoice.status === filter
  )

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div role="group" aria-label="Filter by status" className="flex gap-1">
        {filters.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={filter === value ? "secondary" : "ghost"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Customer</TableHead>
            <TableHead scope="col">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>
                <Empty className="border-0 md:p-8">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <SearchXIcon aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>No refunded invoices</EmptyTitle>
                    <EmptyDescription>
                      Invoices appear here after you refund a payment.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setFilter("All")}
                    >
                      Show all invoices
                    </Button>
                  </EmptyContent>
                </Empty>
              </TableCell>
            </TableRow>
          ) : (
            visible.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>{invoice.id}</TableCell>
                <TableCell>{invoice.customer}</TableCell>
                <TableCell>{invoice.status}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

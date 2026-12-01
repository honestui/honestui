import Link from "next/link"

import { Badge } from "@/registry/default/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const invoices = [
  { id: "INV-1042", status: "Paid", due: "Mar 4", amount: "$1,240.00" },
  { id: "INV-1043", status: "Due", due: "Mar 18", amount: "$180.00" },
  { id: "INV-1044", status: "Overdue", due: "Feb 20", amount: "$96.50" },
  { id: "INV-1045", status: "Paid", due: "Mar 22", amount: "$12,400.00" },
] as const

const variants = {
  Paid: "success",
  Due: "warning",
  Overdue: "error",
} as const

export default function TableInvoiceList() {
  return (
    <div className="w-full max-w-xl">
      <Table aria-label="Invoices">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Due</TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell>
                <Link
                  href="/docs/components/table"
                  className="underline-offset-4 hover:underline"
                >
                  {invoice.id}
                </Link>
              </TableCell>
              <TableCell>
                <Badge variant={variants[invoice.status]}>
                  {invoice.status}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap">{invoice.due}</TableCell>
              <TableCell className="text-end whitespace-nowrap tabular-nums">
                {invoice.amount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

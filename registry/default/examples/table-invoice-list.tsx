import { Download as DownloadIcon } from "honestui/icons"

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

function invoiceFile({ id, status, due, amount }: (typeof invoices)[number]) {
  const csv = `Invoice,Status,Due,Amount\r\n${id},${status},${due},"${amount}"\r\n`
  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`
}

export default function TableInvoiceList() {
  return (
    <div className="@container/invoices w-full max-w-xl">
      <Table
        aria-label="Invoices"
        className="@max-[23rem]/invoices:[--hui-density-cell-padding-inline:0.5rem] @max-[17rem]/invoices:[--hui-density-cell-padding-inline:0.25rem]"
      >
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col" className="@max-[23rem]/invoices:hidden">Due</TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableHead scope="row" className="text-foreground">
                <a
                  href={invoiceFile(invoice)}
                  download={`${invoice.id}.csv`}
                  aria-label={`Download ${invoice.id} as CSV`}
                  className="inline-flex min-h-6 items-center gap-1.5 rounded-sm whitespace-nowrap decoration-muted-foreground underline-offset-4 hover:underline @max-[17rem]/invoices:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {invoice.id}
                  <DownloadIcon aria-hidden="true" className="size-3.5 text-muted-foreground @max-[17rem]/invoices:hidden" />
                </a>
                <span className="block text-xs font-normal text-muted-foreground @[23rem]/invoices:hidden">
                  Due {invoice.due}
                </span>
              </TableHead>
              <TableCell>
                <Badge variant={variants[invoice.status]}>
                  {invoice.status}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap @max-[23rem]/invoices:hidden">{invoice.due}</TableCell>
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

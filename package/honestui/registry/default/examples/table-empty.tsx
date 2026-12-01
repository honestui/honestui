import { Button } from "@/registry/default/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

export default function TableEmpty() {
  return (
    <div className="w-full max-w-lg">
      <Table aria-label="Overdue invoices">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Due</TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={3} className="py-10 text-center">
              <p>No overdue invoices.</p>
              <Button variant="outline" size="sm" className="mt-3">
                Show all invoices
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

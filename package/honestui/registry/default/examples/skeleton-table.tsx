import { Skeleton } from "@/registry/default/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const widths = ["w-28", "w-20", "w-32", "w-24"]

export default function SkeletonTable() {
  return (
    <div aria-busy="true" className="w-full max-w-lg">
      <span className="sr-only" role="status">
        Loading invoices
      </span>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Customer</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody aria-hidden="true">
          {widths.map((width) => (
            <TableRow key={width}>
              <TableCell>
                <Skeleton className={`h-4 ${width}`} />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-14 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="ms-auto h-4 w-16" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

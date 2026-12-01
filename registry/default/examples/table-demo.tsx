import { Badge } from "@/registry/default/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  TableSectionHeader,
} from "@/registry/default/ui/table";

export default function TableDemo() {
  return (
    <div className="w-full min-w-0 max-w-4xl">
      <Table>
        <TableCaption>Project budgets this quarter</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Project</TableHead>
            <TableHead scope="col">Payment</TableHead>
            <TableHead scope="col">Team</TableHead>
            <TableHead className="text-end" scope="col">
              Budget
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableSectionHeader>
            <TableHead colSpan={4} scope="colgroup">
              Active projects
            </TableHead>
          </TableSectionHeader>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              Website redesign
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                Paid
              </Badge>
            </TableCell>
            <TableCell>Frontend</TableCell>
            <TableCell className="text-end tabular-nums">$12,500</TableCell>
          </TableRow>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              Mobile app
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-muted-foreground/64"
                  aria-hidden="true"
                />
                Unpaid
              </Badge>
            </TableCell>
            <TableCell>Mobile</TableCell>
            <TableCell className="text-end tabular-nums">$8,750</TableCell>
          </TableRow>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              API integration
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-amber-500"
                  aria-hidden="true"
                />
                Pending
              </Badge>
            </TableCell>
            <TableCell>Backend</TableCell>
            <TableCell className="text-end tabular-nums">$5,200</TableCell>
          </TableRow>
          <TableSectionHeader>
            <TableHead colSpan={4} scope="colgroup">
              Completed projects
            </TableHead>
          </TableSectionHeader>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              Database migration
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                Paid
              </Badge>
            </TableCell>
            <TableCell>DevOps</TableCell>
            <TableCell className="text-end tabular-nums">$3,800</TableCell>
          </TableRow>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              User dashboard
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
                Paid
              </Badge>
            </TableCell>
            <TableCell>UX</TableCell>
            <TableCell className="text-end tabular-nums">$7,200</TableCell>
          </TableRow>
          <TableRow>
            <TableHead className="font-medium text-foreground" scope="row">
              Security audit
            </TableHead>
            <TableCell>
              <Badge variant="outline">
                <span
                  className="size-1.5 rounded-full bg-red-500"
                  aria-hidden="true"
                />
                Failed
              </Badge>
            </TableCell>
            <TableCell>Security</TableCell>
            <TableCell className="text-end tabular-nums">$2,100</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>Total budget</TableCell>
            <TableCell className="text-end tabular-nums font-medium">$39,550</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

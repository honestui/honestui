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
} from "@/registry/default/ui/table"

import { fixture } from "../fixture"

export default fixture({
  name: "table",
  render: () => (
    <Table>
      <TableCaption>Project budgets this quarter</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Project</TableHead>
          <TableHead scope="col">Team</TableHead>
          <TableHead scope="col">Budget</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableSectionHeader>
          <TableHead colSpan={3} scope="colgroup">
            Active projects
          </TableHead>
        </TableSectionHeader>
        <TableRow>
          <TableHead scope="row">Website redesign</TableHead>
          <TableCell>Frontend</TableCell>
          <TableCell>$12,500</TableCell>
        </TableRow>
        <TableRow data-state="selected">
          <TableCell>Mobile app</TableCell>
          <TableCell>Mobile</TableCell>
          <TableCell>$8,750</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell>$21,250</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
})

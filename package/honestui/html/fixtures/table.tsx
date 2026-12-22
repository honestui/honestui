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
  axes: {
    striped: { values: [false, true], on: "table" },
  },
  render: ({ striped }) => (
    <Table striped={striped as boolean}>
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
  groups: [
    {
      axes: {
        pinned: { values: ["none", "start", "end"], on: "table-cell" },
      },
      render: ({ pinned }) => (
        <Table>
          <TableBody>
            <TableRow>
              <TableCell pinned={pinned === "none" ? undefined : (pinned as never)}>INV-1042</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      ),
    },
    {
      axes: {
        headPinned: { values: ["none", "start", "end"], on: "table-head", attr: "data-pinned", modifier: "pinned" as never },
      },
      parts: { "[data-slot=table-sort] > svg": "table-sort-icon" },
      render: ({ headPinned }) => (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" pinned={headPinned === "none" ? undefined : (headPinned as never)} sort="asc" onSort={() => {}}>
                Due date
              </TableHead>
            </TableRow>
          </TableHeader>
        </Table>
      ),
    },
  ],
})

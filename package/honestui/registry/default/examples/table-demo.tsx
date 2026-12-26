import { ChartBar, Code, Database, Monitor, ShieldCheck, Smartphone } from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"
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

const groups = [
  {
    title: "Active projects",
    projects: [
      { name: "Website redesign", icon: Monitor, team: "Frontend", payment: "Paid", budget: 12500 },
      { name: "Mobile app", icon: Smartphone, team: "Mobile", payment: "Unpaid", budget: 8750 },
      { name: "API integration", icon: Code, team: "Backend", payment: "Pending", budget: 5200 },
    ],
  },
  {
    title: "Completed projects",
    projects: [
      { name: "Database migration", icon: Database, team: "DevOps", payment: "Paid", budget: 3800 },
      { name: "User dashboard", icon: ChartBar, team: "UX", payment: "Paid", budget: 7200 },
      { name: "Security audit", icon: ShieldCheck, team: "Security", payment: "Failed", budget: 2100 },
    ],
  },
] as const

const statuses = {
  Paid: "success",
  Unpaid: "secondary",
  Pending: "warning",
  Failed: "error",
} as const

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

export default function TableDemo() {
  const total = groups.reduce(
    (sum, group) => sum + group.projects.reduce((subtotal, project) => subtotal + project.budget, 0),
    0
  )

  return (
    <div className="@container w-full min-w-0 max-w-4xl">
      <Table
        className="[--hui-density-cell-padding-inline:0.375rem] @sm:[--hui-density-cell-padding-inline:1rem]"
        containerClassName="rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-soft)]"
      >
        <TableCaption className="sr-only">Project budgets this quarter</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Project</TableHead>
            <TableHead scope="col">Payment</TableHead>
            <TableHead className="text-end" scope="col">Budget</TableHead>
          </TableRow>
        </TableHeader>
        {groups.map(({ title, projects }) => (
          <TableBody key={title}>
            <TableSectionHeader>
              <TableHead colSpan={3} scope="rowgroup">{title}</TableHead>
            </TableSectionHeader>
            {projects.map(({ name, icon: Icon, team, payment, budget }) => (
              <TableRow key={name}>
                <TableHead scope="row">
                  <div className="flex items-center gap-3">
                    <span className="hidden size-8 shrink-0 place-items-center rounded-[var(--hui-radius-control-sm,7px)] bg-[var(--hui-color-background-panel)] text-[var(--hui-color-foreground-base-primary)] inset-ring-1 inset-ring-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-feather)] @md:grid">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      <span className="block text-foreground">{name}</span>
                      <span className="text-xs font-normal">{team}</span>
                    </span>
                  </div>
                </TableHead>
                <TableCell>
                  <Badge variant={statuses[payment]} dot>{payment}</Badge>
                </TableCell>
                <TableCell className="text-end whitespace-nowrap tabular-nums">{dollars.format(budget)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        ))}
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total budget</TableCell>
            <TableCell className="text-end whitespace-nowrap tabular-nums">{dollars.format(total)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

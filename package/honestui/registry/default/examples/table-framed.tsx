import { Badge } from "@/registry/default/ui/badge"
import { Frame, FramePanel } from "@/registry/default/ui/frame"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const projects = [
  { name: "Website redesign", team: "Frontend", budget: "$12,500" },
  { name: "Mobile app", team: "Mobile", budget: "$8,750" },
  { name: "Database migration", team: "Platform", budget: "$3,800" },
]

export default function TableFramed() {
  return (
    <Frame className="@container/budgets w-full min-w-0 max-w-2xl">
      <FramePanel>
        <Table aria-label="Project budgets">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Project</TableHead>
              <TableHead scope="col" className="@max-[26rem]/budgets:hidden">Team</TableHead>
              <TableHead scope="col" className="@max-[26rem]/budgets:hidden">Phase</TableHead>
              <TableHead scope="col" className="text-end">
                Budget
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.name}>
                <TableCell className="font-medium">
                  {project.name}
                  <span className="block text-xs font-normal text-muted-foreground @[26rem]/budgets:hidden">
                    {project.team}
                  </span>
                </TableCell>
                <TableCell className="@max-[26rem]/budgets:hidden">{project.team}</TableCell>
                <TableCell className="@max-[26rem]/budgets:hidden">
                  <Badge variant="outline">Active</Badge>
                </TableCell>
                <TableCell className="text-end whitespace-nowrap tabular-nums">
                  {project.budget}
                  <span className="mt-1 block @[26rem]/budgets:hidden">
                    <Badge variant="outline">Active</Badge>
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="@[26rem]/budgets:hidden">Total</TableCell>
              <TableCell colSpan={3} className="@max-[26rem]/budgets:hidden">Total</TableCell>
              <TableCell className="text-end whitespace-nowrap tabular-nums">$25,050</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </FramePanel>
    </Frame>
  )
}

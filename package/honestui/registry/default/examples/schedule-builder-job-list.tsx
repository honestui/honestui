import {
  describeCron,
  getNextRuns,
} from "@/registry/default/product/schedule-builder/schedule-builder-utils"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

/** A fixed moment, so the example always shows the same runs. */
const from = new Date("2026-06-04T12:00:00Z")

const jobs = [
  { name: "Sync contacts", cron: "*/15 * * * *" },
  { name: "Send digest", cron: "0 9 * * 1-5" },
  { name: "Archive logs", cron: "30 2 1 * *" },
]

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Berlin",
})

export default function ScheduleBuilderJobList() {
  return (
    <div className="@container/jobs w-full max-w-2xl min-w-0">
      <Table aria-label="Scheduled jobs">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Job</TableHead>
            <TableHead scope="col" className="@max-[24rem]/jobs:hidden">Runs</TableHead>
            <TableHead scope="col">Next run in Berlin</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => {
            const [next] = getNextRuns(job.cron, {
              from,
              count: 1,
              timeZone: "Europe/Berlin",
            })

            const schedule = describeCron(job.cron, { locale: "en-US" })
            return (
              <TableRow key={job.name}>
                <TableCell>
                  {job.name}
                  <span className="block text-xs font-normal text-balance text-muted-foreground @[24rem]/jobs:hidden">
                    {schedule}
                  </span>
                </TableCell>
                <TableCell className="@max-[24rem]/jobs:hidden">{schedule}</TableCell>
                <TableCell className="text-balance tabular-nums">{next ? dateFormat.format(next.date) : "Never"}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

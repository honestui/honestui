import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const actions = [
  "Signed in",
  "Changed plan",
  "Invited Mia Chen",
  "Exported invoices",
  "Rotated API key",
  "Removed a domain",
]

const events = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  time: `${String(17 - i).padStart(2, "0")}:${String((i * 17) % 60).padStart(2, "0")}`,
  person: i % 3 === 0 ? "Leo Martin" : "Nora Patel",
  action: actions[i % actions.length],
}))

export default function TableStickyHeader() {
  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border bg-background shadow-[var(--hui-shadow-feather)]">
      <Table aria-label="Audit log" containerClassName="max-h-64">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Time</TableHead>
            <TableHead scope="col">Person</TableHead>
            <TableHead scope="col">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {events.map((event) => (
            <TableRow key={event.id}>
              <TableCell className="whitespace-nowrap tabular-nums">
                <span className="inline-flex items-center gap-2 font-mono text-xs">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--hui-accent-9)]" />
                  {event.time}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap font-medium! text-foreground">{event.person}</TableCell>
              <TableCell>{event.action}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

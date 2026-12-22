import { ScrollArea } from "@/registry/default/ui/scroll-area"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]

const regions = [
  "Toronto",
  "Montreal",
  "New York",
  "Chicago",
  "London",
  "Paris",
  "Berlin",
  "Madrid",
  "Tokyo",
  "Sydney",
]

export default function ScrollAreaBoth() {
  return (
    <ScrollArea
      orientation="both"
      role="region"
      aria-label="Orders by city and month"
      className="h-64 w-full min-w-0 max-w-md rounded-xl border bg-background shadow-[var(--hui-shadow-soft)]"
    >
      <table className="w-max text-sm">
        <caption className="sr-only">Orders by city and month</caption>
        <thead className="sticky top-0 z-10 bg-[var(--hui-neutral-2)]">
          <tr className="border-b bg-[var(--hui-neutral-2)] text-muted-foreground">
            <th scope="col" className="sticky start-0 bg-[var(--hui-neutral-2)] px-4 py-2 text-start font-medium">
              City
            </th>
            {months.map((month) => (
              <th
                key={month}
                scope="col"
                className="px-4 py-2 text-end font-medium"
              >
                {month}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {regions.map((region, row) => (
            <tr key={region} className="border-b last:border-0">
              <th scope="row" className="sticky start-0 bg-[var(--hui-neutral-2)] px-4 py-2 text-start font-medium">
                {region}
              </th>
              {months.map((month, column) => (
                <td
                  key={month}
                  className="px-4 py-2 text-end text-muted-foreground tabular-nums"
                >
                  {320 + ((row * 47 + column * 83) % 460)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  )
}

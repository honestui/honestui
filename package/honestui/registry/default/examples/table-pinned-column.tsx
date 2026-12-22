import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]
const regions = [
  { name: "North America", values: [412, 438, 460, 455, 482, 510, 534, 549] },
  { name: "Europe", values: [298, 305, 322, 340, 338, 352, 367, 371] },
  { name: "Asia Pacific", values: [184, 201, 220, 246, 263, 281, 300, 322] },
  { name: "Latin America", values: [96, 104, 99, 112, 120, 131, 128, 140] },
  { name: "Middle East", values: [61, 66, 70, 74, 71, 80, 88, 93] },
]

export default function TablePinnedColumn() {
  return (
    <Table
      aria-label="Monthly revenue by region"
      striped
      className="w-max min-w-full"
      containerClassName="max-w-lg rounded-[var(--hui-radius-3)] border-[0.5px]"
    >
      <TableHeader>
        <TableRow>
          <TableHead scope="col" pinned="start" className="min-w-32">
            Region
          </TableHead>
          {months.map((month) => (
            <TableHead key={month} scope="col" className="min-w-20 text-end">
              {month}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {regions.map(({ name, values }) => (
          <TableRow key={name}>
            <TableHead scope="row" pinned="start" className="text-foreground">
              {name}
            </TableHead>
            {values.map((value, index) => (
              <TableCell key={months[index]} className="text-end tabular-nums">
                ${value}k
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

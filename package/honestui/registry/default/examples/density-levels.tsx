import { Button } from "@/registry/default/ui/button"
import { DensityScope } from "@/registry/default/ui/density"
import { Input } from "@/registry/default/ui/input"

const levels = [
  { density: "compact", label: "Compact" },
  { density: "default", label: "Default" },
  { density: "comfortable", label: "Comfortable" },
] as const

// Sample data for the demo.
const invoices = [
  { id: "INV-1042", customer: "Northwind Traders" },
  { id: "INV-1043", customer: "Contoso Ltd" },
]

export default function DensityLevels() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-6 sm:grid-cols-3">
      {levels.map(({ density, label }) => (
        <DensityScope
          key={density}
          density={density}
          className="grid min-w-0 gap-[var(--hui-density-gap)]"
        >
          <p className="text-sm font-medium">{label}</p>
          <Input
            aria-label={`Search invoices, ${label.toLowerCase()}`}
            placeholder="Search invoices"
          />
          <ul className="divide-y divide-border border-y-[0.5px] border-border">
            {invoices.map((invoice) => (
              <li
                key={invoice.id}
                className="py-[var(--hui-density-cell-padding-block)] text-sm"
              >
                {invoice.id}
                <span className="block text-xs text-muted-foreground density-compact:hidden">
                  {invoice.customer}
                </span>
              </li>
            ))}
          </ul>
          <Button variant="secondary">Export</Button>
        </DensityScope>
      ))}
    </div>
  )
}

"use client"

import * as React from "react"

import {
  DateRangePicker,
  type DateRange,
} from "@/registry/default/product/date-range-picker/date-range-picker"
import { Button } from "@/registry/default/ui/button"

const quarters = [
  { label: "Q1 2026", from: new Date(2026, 0, 1), to: new Date(2026, 2, 31) },
  { label: "Q2 2026", from: new Date(2026, 3, 1), to: new Date(2026, 5, 30) },
]

export default function DateRangePickerControlled() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: quarters[0].from,
    to: quarters[0].to,
  })

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-3)]">
      <div className="flex flex-wrap gap-[var(--hui-space-2)]">
        {quarters.map((quarter) => (
          <Button
            key={quarter.label}
            variant="outline"
            size="sm"
            onClick={() => setRange({ from: quarter.from, to: quarter.to })}
          >
            {quarter.label}
          </Button>
        ))}
      </div>
      <DateRangePicker
        value={range}
        onValueChange={setRange}
        aria-label="Report period"
      />
    </div>
  )
}

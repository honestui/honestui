"use client"

import * as React from "react"
import { addDays, differenceInCalendarDays, min, setDate, startOfDay, startOfMonth, subDays } from "date-fns"

import { DateRangePicker } from "@/registry/default/product/date-range-picker/date-range-picker"
import type { DateRange } from "@/registry/default/product/date-range-picker/date-range-utils"

/**
 * The full configuration: quick ranges, two months, a selection wide enough
 * to show start, middle, and end states, disabled pending days, and Apply
 * before the filter commits.
 */
export default function DateRangePickerDemo() {
  const today = React.useMemo(() => startOfDay(new Date()), [])
  // Keep the report within completed days, including early in the month.
  const yesterday = subDays(today, 1)
  const initialTo = min([setDate(startOfMonth(today), 5), yesterday])
  const initialFrom = subDays(initialTo, 10)
  const lastMonth = subDays(startOfMonth(today), 1)
  const presets = [
    { label: "Yesterday", getValue: () => ({ from: yesterday, to: yesterday }) },
    ...[7, 14, 30, 90].map((days) => ({
      label: `Last ${days} days`,
      getValue: () => ({ from: subDays(today, days), to: yesterday }),
    })),
    { label: "Last month", getValue: () => ({ from: startOfMonth(lastMonth), to: lastMonth }) },
  ]
  const [value, setValue] = React.useState<DateRange | undefined>({
    from: initialFrom,
    to: initialTo,
  })

  const days = value?.from && value.to ? differenceInCalendarDays(value.to, value.from) + 1 : 0

  return (
    <div className="w-full max-w-xs min-w-0">
      <p className="m-0 mb-2 text-sm font-medium">Report period</p>
      <DateRangePicker
        aria-label="Report period"
        value={value}
        onValueChange={setValue}
        presets={presets}
        confirmMode
        clearable
        numberOfMonths={2}
        minDate={subDays(today, 400)}
        maxDate={addDays(today, 180)}
        isDateDisabled={(date) => date.getTime() > yesterday.getTime()}
      />
      <p className="m-0 mt-3 text-xs tabular-nums text-[var(--hui-color-foreground-base-secondary)]" role="status">
        <span className="sr-only">Report period: </span>
        {days ? `${days} ${days === 1 ? "day" : "days"} in this report` : "No dates selected"}
      </p>
    </div>
  )
}

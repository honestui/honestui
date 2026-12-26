"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Calendar } from "@/registry/default/ui/calendar"

const presets = [
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "In 3 days", days: 3 },
  { label: "In a week", days: 7 },
  { label: "In 2 weeks", days: 14 },
]

function inDays(days: number) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date
}

export default function CalendarPresets() {
  const [date, setDate] = React.useState<Date | undefined>(() => inDays(0))
  const [month, setMonth] = React.useState(() => inDays(0))

  return (
    <div className="@container/calendar-dates flex w-full min-w-0 justify-center">
      <div className="flex min-w-0 max-w-72 flex-col @[24rem]/calendar-dates:max-w-full @[24rem]/calendar-dates:flex-row overflow-hidden rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-background shadow-[var(--hui-shadow-feather)]">
        <div
          role="group"
          aria-label="Quick dates"
          className="flex gap-1 p-2 @max-[24rem]/calendar-dates:flex-wrap @max-[24rem]/calendar-dates:justify-center @max-[24rem]/calendar-dates:border-b-[0.5px] @[24rem]/calendar-dates:w-32 @[24rem]/calendar-dates:flex-col @[24rem]/calendar-dates:border-e-[0.5px]"
        >
          {presets.map(({ label, days }) => {
            const target = inDays(days)
            const selected = date?.toDateString() === target.toDateString()
            return (
              <Button
                key={label}
                variant={selected ? "secondary" : "ghost"}
                size="sm"
                className="justify-start font-normal! pointer-coarse:min-h-11 @[24rem]/calendar-dates:w-full"
                aria-pressed={selected}
                onClick={() => {
                  setDate(target)
                  setMonth(target)
                }}
              >
                {label}
              </Button>
            )
          })}
        </div>
        <Calendar
          labels={{ labelNav: () => "Quick dates navigation" }}
          mode="single"
          month={month}
          onMonthChange={setMonth}
          selected={date}
          onSelect={setDate}
          className="mx-auto"
        />
      </div>
    </div>
  )
}

"use client"

import * as React from "react"

import { Calendar } from "@/registry/default/ui/calendar"

const month = new Date(2027, 5, 1)

export default function CalendarMultiple() {
  const [dates, setDates] = React.useState<Date[] | undefined>([
    new Date(2027, 5, 8),
    new Date(2027, 5, 10),
    new Date(2027, 5, 15),
  ])
  const count = dates?.length ?? 0

  return (
    <Calendar
      labels={{ labelNav: () => "Multiple dates navigation" }}
      mode="multiple"
      max={5}
      selected={dates}
      onSelect={setDates}
      defaultMonth={month}
      footer={`${count} of 5 delivery days chosen.`}
      className="rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
    />
  )
}

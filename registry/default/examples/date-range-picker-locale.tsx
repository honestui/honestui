"use client"

import * as React from "react"
import { de } from "date-fns/locale"

import {
  DateRangePicker,
  type DateRange,
} from "@/registry/default/product/date-range-picker/date-range-picker"

const dayFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeZone: "UTC" })

/** Formats the local calendar day, whatever the reader's time zone. */
function formatDay(date: Date) {
  return dayFormat.format(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
}

export default function DateRangePickerLocale() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 4, 12),
    to: new Date(2026, 4, 25),
  })

  return (
    <div className="w-full max-w-sm min-w-0" lang="de">
      <DateRangePicker
        value={range}
        onValueChange={setRange}
        locale={de}
        placeholder="Zeitraum wählen"
        aria-label="Zeitraum"
        formatRange={(value) =>
          value.from && value.to ? `${formatDay(value.from)} bis ${formatDay(value.to)}` : ""
        }
        labels={{
          previousMonth: "Vorheriger Monat",
          nextMonth: "Nächster Monat",
          clearAction: "Zeitraum löschen",
          selectEndDate: "Enddatum wählen",
          todayLabel: (day) => `Heute, ${day}`,
          startSelected: (day) => `Beginn ${day}. Enddatum wählen.`,
          rangeSelected: (from, to) => `Zeitraum ${from} bis ${to} gewählt.`,
          cleared: "Zeitraum gelöscht.",
          rangeDayLabel: (day, position) =>
            `${day}, ${{ single: "einzelner Tag", start: "Beginn", middle: "im Zeitraum", end: "Ende" }[position]}`,
        }}
      />
    </div>
  )
}

"use client"

import { Calendar } from "@/registry/default/ui/calendar"

const month = new Date(2026, 5, 1)
const deadlines = [new Date(2026, 5, 4), new Date(2026, 5, 18), new Date(2026, 5, 26)]
const timeOff = { from: new Date(2026, 5, 8), to: new Date(2026, 5, 10) }

export default function CalendarEvents() {
  return (
    <Calendar
      mode="single"
      defaultMonth={month}
      showWeekNumber
      modifiers={{ deadline: deadlines, timeOff }}
      modifiersClassNames={{
        deadline:
          "[&>button]:before:absolute [&>button]:before:bottom-[3px] [&>button]:before:left-1/2 [&>button]:before:size-1 [&>button]:before:-translate-x-1/2 [&>button]:before:rounded-full [&>button]:before:bg-[var(--hui-color-background-danger-emphasis)] [&[data-selected]>button]:before:bg-current forced-colors:[&>button]:before:bg-current",
        timeOff: "[&:not([data-selected])>button]:bg-[var(--hui-success-3)] [&:not([data-selected])>button]:text-[var(--hui-success-11)] forced-colors:[&>button]:underline forced-colors:[&>button]:underline-offset-4 forced-colors:[&:not([data-selected])>button]:bg-[Canvas] forced-colors:[&:not([data-selected])>button]:text-[CanvasText]",
      }}
      labels={{
        labelNav: () => "Events navigation",
        labelDayButton: (date, modifiers) =>
          [
            date.toLocaleDateString("en-US", { dateStyle: "full" }),
            modifiers.deadline && "deadline",
            modifiers.timeOff && "time off",
          ]
            .filter(Boolean)
            .join(", "),
      }}
      footer={
        <span className="flex gap-4 px-2">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-[var(--hui-color-background-danger-emphasis)] forced-colors:bg-[CanvasText]" aria-hidden="true" />
            Deadline
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-[var(--hui-success-5)] forced-colors:h-0.5 forced-colors:bg-[CanvasText]" aria-hidden="true" />
            Time off
          </span>
        </span>
      }
      className="rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-background shadow-[var(--hui-shadow-feather)]"
    />
  )
}

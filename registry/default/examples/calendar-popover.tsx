"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Calendar } from "@/registry/default/ui/calendar"
import { Label } from "@/registry/default/ui/label"
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

export default function CalendarPopover() {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = React.useState<Date | undefined>()

  return (
    <div className="grid w-full max-w-60 gap-1.5">
      <Label id={`${id}-label`} htmlFor={id}>Delivery date</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              // Reads both the label and the chosen date.
              aria-labelledby={`${id}-label ${id}`}
              variant="outline"
              className="w-full justify-start"
            />
          }
        >
          <CalendarIcon aria-hidden="true" />
          {date
            ? date.toLocaleDateString("en-US", { dateStyle: "long" })
            : "Choose a date"}
        </PopoverTrigger>
        <PopoverPopup
          align="start"
          aria-label="Choose a delivery date"
          className="w-auto p-0"
        >
          <Calendar
            labels={{ labelNav: () => "Delivery date navigation" }}
            mode="single"
            required
            selected={date}
            onSelect={(next) => {
              setDate(next)
              setOpen(false)
            }}
          />
        </PopoverPopup>
      </Popover>
    </div>
  )
}

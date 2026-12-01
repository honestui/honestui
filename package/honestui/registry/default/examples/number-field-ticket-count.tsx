"use client"

import * as React from "react"

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

const extras = [
  { id: "breakfast", name: "Breakfast", price: 14 },
  { id: "parking", name: "Parking", price: 9 },
] as const

export default function NumberFieldTicketCount() {
  const [counts, setCounts] = React.useState<Record<string, number>>({
    breakfast: 2,
    parking: 1,
  })

  const total = extras.reduce(
    (sum, extra) => sum + extra.price * (counts[extra.id] ?? 0),
    0
  )

  return (
    <div className="w-full max-w-sm rounded-lg border-[0.5px] border-border">
      {extras.map((extra) => (
        <div
          key={extra.id}
          className="flex items-center justify-between gap-4 border-b-[0.5px] border-border px-4 py-3"
        >
          <div className="text-sm">
            <p className="m-0 font-medium text-foreground">{extra.name}</p>
            <p className="m-0 text-muted-foreground">${extra.price} per night</p>
          </div>
          <NumberField
            size="sm"
            className="w-28"
            min={0}
            max={10}
            value={counts[extra.id] ?? 0}
            onValueChange={(value) =>
              setCounts((current) => ({ ...current, [extra.id]: value ?? 0 }))
            }
          >
            <NumberFieldGroup className="w-full">
              <NumberFieldDecrement aria-label={`Remove ${extra.name}`} />
              <NumberFieldInput aria-label={`${extra.name} count`} />
              <NumberFieldIncrement aria-label={`Add ${extra.name}`} />
            </NumberFieldGroup>
          </NumberField>
        </div>
      ))}
      <div className="flex justify-between px-4 py-3 text-sm font-medium text-foreground tabular-nums">
        <span>Total per night</span>
        <span>${total}</span>
      </div>
    </div>
  )
}

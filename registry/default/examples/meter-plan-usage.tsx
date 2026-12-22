"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/registry/default/ui/meter"

const limits = [
  { name: "Seats", used: 8, total: 10, text: "8 of 10" },
  { name: "Projects", used: 12, total: 50, text: "12 of 50" },
  { name: "API requests", used: 41200, total: 50000, text: "41,200 of 50,000" },
] as const

export default function MeterPlanUsage() {
  const [percentages, setPercentages] = React.useState(false)

  return (
    <section
      aria-labelledby="plan-usage-title"
      className="grid w-full max-w-sm gap-5 rounded-[var(--hui-radius-3)] border-[0.5px] border-border bg-background p-5 shadow-[var(--hui-shadow-feather)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h3 id="plan-usage-title" className="m-0 text-sm font-medium text-foreground">
            Team plan
          </h3>
          <p className="m-0 text-xs text-muted-foreground">Monthly usage</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="min-w-24"
          onClick={() => setPercentages((current) => !current)}
        >
          {percentages ? "Show counts" : "Show %"}
        </Button>
      </div>
      {limits.map(({ name, used, total, text }) => (
        <Meter
          key={name}
          value={used}
          max={total}
          getAriaValueText={(formatted) => percentages ? formatted : text}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <MeterLabel>{name}</MeterLabel>
            <MeterValue>{(formatted) => percentages ? formatted : text}</MeterValue>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </section>
  )
}

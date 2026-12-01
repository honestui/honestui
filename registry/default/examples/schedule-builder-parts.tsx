"use client"

import * as React from "react"

import {
  ScheduleBuilder,
  ScheduleBuilderControls,
  ScheduleBuilderSummary,
} from "@/registry/default/product/schedule-builder/schedule-builder"

export default function ScheduleBuilderParts() {
  const [cron, setCron] = React.useState("0 8 31 * *")

  return (
    <div className="w-full max-w-lg min-w-0">
      <ScheduleBuilder
        value={cron}
        onValueChange={setCron}
        timeZone="UTC"
        aria-label="Invoice schedule"
      >
        <ScheduleBuilderControls />
        <ScheduleBuilderSummary />
      </ScheduleBuilder>
    </div>
  )
}

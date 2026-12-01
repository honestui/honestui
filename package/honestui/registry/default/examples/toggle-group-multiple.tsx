"use client"

import * as React from "react"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

export default function ToggleGroupMultiple() {
  const [statuses, setStatuses] = React.useState<string[]>(["open", "review"])

  return (
    <div className="grid justify-items-center gap-3">
      <ToggleGroup
        multiple
        value={statuses}
        onValueChange={setStatuses}
        aria-label="Status"
      >
        <Toggle value="open">Open</Toggle>
        <Toggle value="review">In review</Toggle>
        <Toggle value="done">Done</Toggle>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground" role="status">
        {statuses.length === 0
          ? "Showing every task"
          : `Showing ${statuses.length} of 3 statuses`}
      </p>
    </div>
  )
}

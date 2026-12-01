"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible"

const activity = [
  ["Priya renamed the project", "2 minutes ago"],
  ["Sam uploaded 3 files", "1 hour ago"],
  ["Jo invited Dana", "Yesterday"],
  ["Priya changed the plan", "May 12"],
  ["Sam created the project", "May 9"],
] as const

function Rows({ rows }: { rows: ReadonlyArray<readonly [string, string]> }) {
  return (
    <ul className="divide-y">
      {rows.map(([event, time]) => (
        <li
          key={event}
          className="flex items-center justify-between gap-4 py-2.5 text-sm"
        >
          {event}
          <span className="shrink-0 text-muted-foreground">{time}</span>
        </li>
      ))}
    </ul>
  )
}

export default function CollapsibleShowMore() {
  const [open, setOpen] = React.useState(false)

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-sm"
    >
      <Rows rows={activity.slice(0, 2)} />
      <CollapsiblePanel className="border-t">
        <Rows rows={activity.slice(2)} />
      </CollapsiblePanel>
      <CollapsibleTrigger
        render={<Button variant="outline" size="sm" className="mt-3" />}
      >
        {open ? "Show less" : "Show 3 more"}
      </CollapsibleTrigger>
    </Collapsible>
  )
}

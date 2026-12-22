"use client"

import * as React from "react"

import { Badge, BadgeClose } from "@/registry/default/ui/badge"
import { Button } from "@/registry/default/ui/button"

const allFilters = ["Status: Open", "Owner: Amara", "Due this week"]

export default function BadgeRemovable() {
  const [filters, setFilters] = React.useState(allFilters)

  return (
    <div className="flex min-h-8 flex-wrap items-center justify-center gap-2">
      {filters.map((filter) => (
        <Badge key={filter} variant="secondary" size="lg">
          {filter}
          <BadgeClose
            aria-label={`Remove ${filter}`}
            onClick={(event) => {
              // Keep keyboard focus in the row when this button goes away.
              const badge = event.currentTarget.parentElement
              const next = badge?.nextElementSibling
              const target = next?.querySelector("button")
                ?? badge?.previousElementSibling?.querySelector("button")
                ?? (next instanceof HTMLButtonElement ? next : null)
              target?.focus()
              setFilters(filters.filter((item) => item !== filter))
            }}
          />
        </Badge>
      ))}
      {filters.length < allFilters.length ? (
        <Button
          variant="ghost"
          size="xs"
          onClick={(event) => {
            const row = event.currentTarget.parentElement
            setFilters(allFilters)
            requestAnimationFrame(() => row?.querySelector("button")?.focus())
          }}
        >
          Reset
        </Button>
      ) : null}
    </div>
  )
}

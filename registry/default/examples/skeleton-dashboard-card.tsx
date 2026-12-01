"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Skeleton } from "@/registry/default/ui/skeleton"

const stats = [
  { label: "New", value: "312" },
  { label: "Renewed", value: "1,204" },
  { label: "Lost", value: "48" },
]

export default function SkeletonDashboardCard() {
  const [loading, setLoading] = React.useState(true)

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-4">
      <section
        aria-busy={loading}
        aria-label="Revenue"
        className="w-full rounded-md border p-4"
      >
        <span className="sr-only" role="status">
          {loading ? "Loading revenue" : "Revenue loaded"}
        </span>
        {loading ? (
          <div aria-hidden="true">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="mt-2 h-9 w-40" />
            <div className="mt-4 grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <Skeleton key={stat.label} className="h-16 rounded-md" />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm leading-5 text-muted-foreground">Revenue</p>
            <p className="mt-2 text-3xl leading-9 font-medium tabular-nums">
              $48,290
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex h-16 flex-col justify-center rounded-md bg-muted px-3 text-sm"
                >
                  <dt className="text-muted-foreground">{stat.label}</dt>
                  <dd className="tabular-nums">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>
      <Button variant="secondary" onClick={() => setLoading(!loading)}>
        {loading ? "Show content" : "Show skeleton"}
      </Button>
    </div>
  )
}

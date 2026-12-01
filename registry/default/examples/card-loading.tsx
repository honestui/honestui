"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"
import { Skeleton } from "@/registry/default/ui/skeleton"

export default function CardLoading() {
  const [loading, setLoading] = React.useState(true)

  return (
    <Card className="w-full max-w-sm" aria-busy={loading}>
      <CardHeader>
        <CardTitle>Storage</CardTitle>
        <CardDescription>Used by your workspace</CardDescription>
        <CardAction>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setLoading((current) => !current)}
          >
            {loading ? "Show data" : "Show loading"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardPanel className="grid h-16 content-center">
        {loading ? (
          <div className="grid gap-2">
            <span className="sr-only" role="status">
              Loading storage
            </span>
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-44" />
          </div>
        ) : (
          <div>
            <p className="text-3xl font-medium tabular-nums">8.4 GB</p>
            <p className="text-sm text-muted-foreground">
              of 20 GB on the Team plan
            </p>
          </div>
        )}
      </CardPanel>
    </Card>
  )
}

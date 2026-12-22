import { TrendingUp as TrendingUpIcon } from "honestui/icons"

import {
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"

export default function CardMetricSummary() {
  return (
    <Card size="sm" className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Revenue</CardTitle>
        <CardDescription>Last 30 days</CardDescription>
      </CardHeader>
      <CardPanel>
        <div className="flex items-end justify-between gap-6">
          <div className="text-2xl font-medium tracking-tight tabular-nums">$48.2k</div>
          <div className="flex items-center gap-1 text-sm text-[var(--hui-color-foreground-success-primary-hover)]">
            <TrendingUpIcon aria-hidden="true" className="size-4" />
            12.4%
            <span className="sr-only">more than the previous 30 days</span>
          </div>
        </div>
      </CardPanel>
    </Card>
  )
}

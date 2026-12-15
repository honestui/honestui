"use client"

import * as React from "react"
import { Clock } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"

import {
  QuantityField,
  QuantityFieldControl,
  QuantityFieldLabel,
  QuantityFieldStatus,
  durationUnits,
} from "@/registry/default/product/quantity-field/quantity-field"

const MINUTE = 60
const DAY = 86_400

/**
 * A session timeout stored in seconds. Switch the unit, or paste "1h 30m" or
 * "2 d" into the number: the stored seconds below change only when the
 * quantity does.
 */
export default function QuantityFieldDemo() {
  const [seconds, setSeconds] = React.useState<number | null>(90 * MINUTE)

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-4 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel)] p-4 shadow-[var(--hui-shadow-feather)]">
      <QuantityField
        className="w-full"
        unitGroup={durationUnits}
        units={["min", "h", "d"]}
        defaultUnit="min"
        value={seconds}
        onValueChange={setSeconds}
        min={MINUTE}
        max={DAY}
      >
        <QuantityFieldLabel className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Clock aria-hidden="true" className="size-4" /> Session timeout
        </QuantityFieldLabel>
        <QuantityFieldControl showConversions />
        <QuantityFieldStatus />
      </QuantityField>
      <div role="group" aria-label="Common timeouts" className="flex flex-wrap gap-1.5">
        {[15, 30, 60, 90, 120].map(minutes => (
          <Button key={minutes} variant={seconds === minutes * MINUTE ? "secondary" : "ghost"} size="sm"
            className="pointer-coarse:min-h-[44px] pointer-coarse:after:hidden min-w-[58px] flex-1 px-2 text-xs tabular-nums" aria-pressed={seconds === minutes * MINUTE}
            onClick={() => setSeconds(minutes * MINUTE)}>
            {minutes % 60 === 0 ? `${minutes / 60} h` : `${minutes} min`}
          </Button>
        ))}
      </div>
      <p className="m-0 flex items-center justify-between gap-[var(--hui-space-4)] border-t-[0.5px] border-t-[var(--hui-color-border-base-primary)] pt-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
        <span>Stored value</span>
        <span
          data-testid="stored-seconds"
          className="text-[var(--hui-color-foreground-base-primary)] tabular-nums [font-weight:var(--hui-font-weight-medium)]"
        >
          {seconds === null ? "empty" : `${seconds} seconds`}
        </span>
      </p>
    </div>
  )
}

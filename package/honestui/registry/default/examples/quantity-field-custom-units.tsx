"use client"

import * as React from "react"

import {
  QuantityField,
  QuantityFieldControl,
  QuantityFieldLabel,
  QuantityFieldStatus,
  type QuantityUnitGroup,
} from "@/registry/default/product/quantity-field/quantity-field"

const bitrateUnits: QuantityUnitGroup<"kbps" | "Mbps"> = {
  base: "kbps",
  units: [
    { key: "kbps", symbol: "kbps", name: "Kilobits per second", factor: 1 },
    { key: "Mbps", symbol: "Mbps", name: "Megabits per second", factor: 1000 },
  ],
}

export default function QuantityFieldCustomUnits() {
  const [kbps, setKbps] = React.useState<number | null>(4500)

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-3)]">
      <QuantityField
        unitGroup={bitrateUnits}
        defaultUnit="Mbps"
        value={kbps}
        onValueChange={setKbps}
        max={20_000}
      >
        <QuantityFieldLabel>Video bitrate</QuantityFieldLabel>
        <QuantityFieldControl />
        <QuantityFieldStatus />
      </QuantityField>
      <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
        Stored value: {kbps === null ? "empty" : `${kbps} kbps`}
      </p>
    </div>
  )
}

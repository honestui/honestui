"use client"

import {
  QuantityField,
  QuantityFieldControl,
  QuantityFieldLabel,
  QuantityFieldStatus,
  durationUnits,
} from "@/registry/default/product/quantity-field/quantity-field"

const states = [
  { label: "Out of range", value: 26 * 3600, max: 86_400 },
  { label: "Read only", value: 2 * 3600, readOnly: true },
  { label: "Disabled", value: 2 * 3600, disabled: true },
  { label: "Without steppers", value: 2 * 3600, steppers: false },
]

export default function QuantityFieldStates() {
  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-6)] sm:grid-cols-2">
      {states.map(({ label, value, steppers, ...state }) => (
        <QuantityField
          key={label}
          unitGroup={durationUnits}
          units={["min", "h", "d"]}
          defaultUnit="h"
          defaultValue={value}
          {...state}
        >
          <QuantityFieldLabel>{label}</QuantityFieldLabel>
          <QuantityFieldControl steppers={steppers} />
          <QuantityFieldStatus />
        </QuantityField>
      ))}
    </div>
  )
}

import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

const fields: {
  id: string
  label: string
  value: number
  step?: number
  format: Intl.NumberFormatOptions
}[] = [
  { id: "nightly-rate", label: "Nightly rate", value: 120, format: { style: "currency", currency: "USD" } },
  { id: "deposit", label: "Deposit", value: 0.2, step: 0.05, format: { style: "percent" } },
  { id: "distance", label: "Distance", value: 12, format: { style: "unit", unit: "kilometer" } },
]

export default function NumberFieldWithFormattedValue() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      {fields.map(({ id, label, value, step, format }) => (
        <div key={id} className="grid gap-2">
          <Label htmlFor={id}>{label}</Label>
          <NumberField
            id={id}
            className="w-44"
            defaultValue={value}
            min={0}
            step={step}
            locale="en-US"
            format={format}
          >
            <NumberFieldGroup className="w-full">
              <NumberFieldDecrement />
              <NumberFieldInput />
              <NumberFieldIncrement />
            </NumberFieldGroup>
          </NumberField>
        </div>
      ))}
    </div>
  )
}

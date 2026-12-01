import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function NumberFieldSizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-6">
      {sizes.map(({ size, label }) => (
        <div key={size} className="grid gap-2">
          <Label htmlFor={`guests-${size}`}>{label}</Label>
          <NumberField id={`guests-${size}`} size={size} defaultValue={2} className="w-40">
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

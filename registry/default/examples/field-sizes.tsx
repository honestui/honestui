import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function FieldSizes() {
  return (
    <div className="grid w-full max-w-2xl items-end gap-4 sm:grid-cols-3">
      {sizes.map(({ size, label }) => (
        <Field key={size}>
          <FieldLabel>{label}</FieldLabel>
          <FieldControl size={size} placeholder="Full name" />
        </Field>
      ))}
    </div>
  )
}

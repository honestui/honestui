"use client"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import { OTPField } from "@/registry/default/ui/otp-field"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function OTPFieldSizes() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      {sizes.map(({ size, label }) => (
        <Field key={size} className="w-fit">
          <FieldLabel>{label}</FieldLabel>
          <OTPField length={4} size={size} defaultValue="4821" />
        </Field>
      ))}
    </div>
  )
}

"use client"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import { OTPField } from "@/registry/default/ui/otp-field"

export default function OTPFieldStates() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <Field className="w-fit">
        <FieldLabel>Hidden</FieldLabel>
        <OTPField length={4} mask defaultValue="4821" />
      </Field>
      <Field className="w-fit">
        <FieldLabel>Read-only</FieldLabel>
        <OTPField length={4} readOnly defaultValue="4821" />
      </Field>
      <Field className="w-fit" disabled>
        <FieldLabel>Disabled</FieldLabel>
        <OTPField length={4} defaultValue="4821" />
      </Field>
    </div>
  )
}

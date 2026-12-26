"use client"

import { useState } from "react"
import { Users } from "honestui/icons"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

export default function NumberFieldDemo() {
  const [guests, setGuests] = useState<number | null>(2)
  return (
    <Field name="guests" className="w-full max-w-xs gap-3">
      <div className="flex items-center justify-between gap-4">
        <FieldLabel className="flex items-center gap-2">
          <Users aria-hidden="true" className="size-4" /> Guests
        </FieldLabel>
        <span className="text-xs text-[var(--hui-color-foreground-base-secondary)]">
          $48 per person
        </span>
      </div>
      <NumberField value={guests} onValueChange={setGuests} min={1} max={12}>
        <NumberFieldGroup className="w-full">
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <div className="flex items-center justify-between border-t border-[var(--hui-color-border-base-primary)] pt-3 text-sm">
        Total
        <output className="text-lg font-semibold tabular-nums">
          {guests === null ? "—" : `$${48 * guests}`}
        </output>
      </div>
    </Field>
  )
}

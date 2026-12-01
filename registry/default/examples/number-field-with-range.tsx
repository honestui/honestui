"use client"

import { Field, FieldDescription, FieldLabel } from "@/registry/default/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

export default function NumberFieldWithRange() {
  return (
    <Field name="rooms" className="w-fit">
      <FieldLabel>Rooms</FieldLabel>
      <NumberField defaultValue={4} min={1} max={5}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <FieldDescription>Book between 1 and 5 rooms.</FieldDescription>
    </Field>
  )
}

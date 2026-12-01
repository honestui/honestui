import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

export default function NumberFieldDemo() {
  return (
    <Field name="guests" className="w-fit">
      <FieldLabel>Guests</FieldLabel>
      <NumberField defaultValue={2} min={1} max={12}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </Field>
  )
}

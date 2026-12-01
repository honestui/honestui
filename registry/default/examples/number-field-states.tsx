import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"

const parts = (
  <NumberFieldGroup className="w-full">
    <NumberFieldDecrement />
    <NumberFieldInput />
    <NumberFieldIncrement />
  </NumberFieldGroup>
)

export default function NumberFieldStates() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      <div className="grid gap-2">
        <Label htmlFor="nights-disabled">Disabled</Label>
        <NumberField id="nights-disabled" defaultValue={3} disabled className="w-40">
          {parts}
        </NumberField>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="nights-read-only">Read-only</Label>
        <NumberField id="nights-read-only" defaultValue={3} readOnly className="w-40">
          {parts}
        </NumberField>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="nights-error">Error</Label>
        <NumberField id="nights-error" defaultValue={30} className="w-40">
          <NumberFieldGroup className="w-full">
            <NumberFieldDecrement />
            <NumberFieldInput aria-invalid aria-describedby="nights-error-message" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <p
          id="nights-error-message"
          className="m-0 text-xs text-[var(--hui-color-foreground-danger-primary)]"
        >
          Stays are limited to 28 nights.
        </p>
      </div>
    </div>
  )
}

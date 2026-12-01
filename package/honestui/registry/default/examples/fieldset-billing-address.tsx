import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"

export default function FieldsetBillingAddress() {
  return (
    <Fieldset className="w-full max-w-md rounded-sm border-[0.5px] border-border p-4">
      <FieldsetLegend>Billing address</FieldsetLegend>
      <Field>
        <FieldLabel>Street</FieldLabel>
        <FieldControl autoComplete="billing street-address" defaultValue="500 Howard Street" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <Field>
          <FieldLabel>City</FieldLabel>
          <FieldControl autoComplete="billing address-level2" defaultValue="San Francisco" />
        </Field>
        <Field>
          <FieldLabel>ZIP code</FieldLabel>
          <FieldControl autoComplete="billing postal-code" inputMode="numeric" defaultValue="94105" />
        </Field>
      </div>
    </Fieldset>
  )
}

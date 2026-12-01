import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"

export default function FieldsetDemo() {
  return (
    <Fieldset className="w-full max-w-sm">
      <FieldsetLegend>Billing details</FieldsetLegend>
      <Field>
        <FieldLabel>Company</FieldLabel>
        <FieldControl type="text" placeholder="Aurora Labs" />
        <FieldDescription>
          Appears on every invoice.
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Tax ID</FieldLabel>
        <FieldControl
          type="text"
          placeholder="US-123456789"
        />
        <FieldDescription>
          Needed for tax-exempt purchases.
        </FieldDescription>
      </Field>
    </Fieldset>
  )
}

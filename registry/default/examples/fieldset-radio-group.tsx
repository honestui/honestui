import {
  Field,
  FieldDescription,
  FieldItem,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

export default function FieldsetRadioGroup() {
  return (
    <Field name="cycle" className="w-full max-w-sm" render={<Fieldset />}>
      <FieldsetLegend>How often should we bill you?</FieldsetLegend>
      <RadioGroup defaultValue="monthly">
        <FieldItem>
          <FieldLabel>
            <Radio value="monthly" /> Every month
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Radio value="quarterly" /> Every three months
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Radio value="yearly" /> Once a year
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
      <FieldDescription>You can change this at any time.</FieldDescription>
    </Field>
  )
}

import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"
import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

const options = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
] as const

export default function RadioGroupDelivery() {
  return (
    <Fieldset>
      <FieldsetLegend>Delivery speed</FieldsetLegend>
      <RadioGroup
        name="delivery"
        defaultValue="express"
        className="flex-row flex-wrap gap-x-6"
      >
        {options.map(({ value, label }) => (
          <Label key={value}>
            <Radio value={value} />
            {label}
          </Label>
        ))}
      </RadioGroup>
    </Fieldset>
  )
}

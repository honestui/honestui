import { Checkbox } from "@/registry/default/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"

const options = [
  { name: "receipts", label: "Receipts", detail: "After each payment", checked: true },
  { name: "reminders", label: "Payment reminders", detail: "Three days before a bill is due", checked: true },
  { name: "offers", label: "Offers", detail: "At most once a month", checked: false },
]

export default function FieldsetNotificationSettings() {
  return (
    <Fieldset className="w-full max-w-sm">
      <FieldsetLegend>Billing emails</FieldsetLegend>
      {options.map((option) => (
        <Field key={option.name}>
          <FieldLabel>
            <Checkbox name={option.name} defaultChecked={option.checked} />
            {option.label}
          </FieldLabel>
          <FieldDescription className="ps-6">{option.detail}</FieldDescription>
        </Field>
      ))}
    </Fieldset>
  )
}

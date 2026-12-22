"use client"

import { Checkbox } from "@/registry/default/ui/checkbox"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/default/ui/combobox"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldItem,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import { Switch } from "@/registry/default/ui/switch"
import { Textarea } from "@/registry/default/ui/textarea"

const cities = [
  { value: "berlin", label: "Berlin" },
  { value: "lagos", label: "Lagos" },
  { value: "lisbon", label: "Lisbon" },
  { value: "seoul", label: "Seoul" },
  { value: "toronto", label: "Toronto" },
]

export default function FieldControls() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
      <Field>
        <FieldLabel>Full name</FieldLabel>
        <FieldControl name="fullName" autoComplete="name" />
        <FieldDescription>Text input</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>City</FieldLabel>
        <Combobox items={cities}>
          <ComboboxInput placeholder="Search cities…" />
          <ComboboxPopup>
            <ComboboxEmpty>No cities match.</ComboboxEmpty>
            <ComboboxList>
              {(city) => (
                <ComboboxItem key={city.value} value={city}>
                  {city.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
        <FieldDescription>Combobox</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Bio</FieldLabel>
        <FieldControl name="bio" render={<Textarea rows={3} />} />
        <FieldDescription>Textarea</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>Guests</FieldLabel>
        <NumberField name="guests" defaultValue={2} min={1} max={8}>
          <NumberFieldGroup className="w-full">
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
        <FieldDescription>Number field</FieldDescription>
      </Field>

      <Field name="plan" render={<Fieldset />}>
        <FieldsetLegend>Plan</FieldsetLegend>
        <RadioGroup defaultValue="team">
          <FieldItem>
            <FieldLabel>
              <Radio value="solo" /> Solo
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel>
              <Radio value="team" /> Team
            </FieldLabel>
          </FieldItem>
        </RadioGroup>
        <FieldDescription>Radio group in a fieldset</FieldDescription>
      </Field>

      <div className="grid gap-4">
        <Field>
          <FieldLabel>
            <Switch name="reminders" defaultChecked />
            Email reminders
          </FieldLabel>
          <FieldDescription>Switch</FieldDescription>
        </Field>
        <Field>
          <FieldLabel>
            <Checkbox name="terms" />
            Accept the terms
          </FieldLabel>
          <FieldDescription>Checkbox</FieldDescription>
        </Field>
      </div>
    </div>
  )
}

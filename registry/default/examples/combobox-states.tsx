"use client"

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
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"

const teammates = [
  { value: "amara-okafor", label: "Amara Okafor" },
  { value: "ben-castillo", label: "Ben Castillo" },
  { value: "chloe-martin", label: "Chloe Martin" },
  { value: "daniel-kim", label: "Daniel Kim" },
  { value: "riya-patel", label: "Riya Patel" },
]

function TeammateCombobox({
  defaultValue,
  disabled,
}: {
  defaultValue?: (typeof teammates)[number]
  disabled?: boolean
}) {
  return (
    <Combobox
      items={teammates}
      defaultValue={defaultValue}
      disabled={disabled}
    >
      <ComboboxInput placeholder="Search teammates…" />
      <ComboboxPopup>
        <ComboboxEmpty>No teammates match.</ComboboxEmpty>
        <ComboboxList>
          {(teammate) => (
            <ComboboxItem
              key={teammate.value}
              value={teammate}
              disabled={teammate.value === "daniel-kim"}
            >
              {teammate.label}
              {teammate.value === "daniel-kim" ? " (on leave)" : null}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  )
}

export default function ComboboxStates() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-3">
      <Field>
        <FieldLabel>Unavailable option</FieldLabel>
        <TeammateCombobox />
        <FieldDescription>Open it to see Daniel Kim dimmed.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Error</FieldLabel>
        <TeammateCombobox />
        <FieldError match>Choose who owns this issue.</FieldError>
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <TeammateCombobox defaultValue={teammates[4]} disabled />
        <FieldDescription>Only project leads can reassign.</FieldDescription>
      </Field>
    </div>
  )
}

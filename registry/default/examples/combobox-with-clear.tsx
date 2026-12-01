"use client"

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/default/ui/combobox"
import { Field, FieldLabel } from "@/registry/default/ui/field"

const teammates = [
  { value: "amara-okafor", label: "Amara Okafor" },
  { value: "ben-castillo", label: "Ben Castillo" },
  { value: "chloe-martin", label: "Chloe Martin" },
  { value: "daniel-kim", label: "Daniel Kim" },
  { value: "elena-rossi", label: "Elena Rossi" },
  { value: "riya-patel", label: "Riya Patel" },
]

export default function ComboboxWithClear() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Assignee (optional)</FieldLabel>
      <Combobox items={teammates} defaultValue={teammates[2]}>
        <ComboboxInput
          placeholder="Search teammates…"
          showClear
          clearProps={{ "aria-label": "Clear assignee" }}
        />
        <ComboboxPopup>
          <ComboboxEmpty>No teammates match.</ComboboxEmpty>
          <ComboboxList>
            {(teammate) => (
              <ComboboxItem key={teammate.value} value={teammate}>
                {teammate.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}

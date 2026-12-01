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
  { value: "riya-patel", label: "Riya Patel" },
]

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function ComboboxSizes() {
  return (
    <div className="grid w-full max-w-2xl items-end gap-4 sm:grid-cols-3">
      {sizes.map(({ size, label }) => (
        <Field key={size}>
          <FieldLabel>{label}</FieldLabel>
          <Combobox items={teammates}>
            <ComboboxInput size={size} placeholder="Search teammates…" />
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
      ))}
    </div>
  )
}

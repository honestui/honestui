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
  { value: "farah-haddad", label: "Farah Haddad" },
  { value: "gabriel-silva", label: "Gabriel Silva" },
  { value: "hana-suzuki", label: "Hana Suzuki" },
  { value: "isaac-mensah", label: "Isaac Mensah" },
  { value: "julia-novak", label: "Julia Novak" },
  { value: "liam-murphy", label: "Liam Murphy" },
  { value: "riya-patel", label: "Riya Patel" },
]

export default function ComboboxDemo() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Assignee</FieldLabel>
      <Combobox items={teammates}>
        <ComboboxInput placeholder="Search teammates…" />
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

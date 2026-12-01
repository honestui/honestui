"use client"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "@/registry/default/ui/combobox"
import { Field, FieldLabel } from "@/registry/default/ui/field"

const teammates = [
  { value: "amara-okafor", label: "Amara Okafor" },
  { value: "ben-castillo", label: "Ben Castillo" },
  { value: "chloe-martin", label: "Chloe Martin" },
  { value: "daniel-kim", label: "Daniel Kim" },
  { value: "elena-rossi", label: "Elena Rossi" },
  { value: "farah-haddad", label: "Farah Haddad" },
  { value: "hana-suzuki", label: "Hana Suzuki" },
  { value: "riya-patel", label: "Riya Patel" },
]

type Teammate = (typeof teammates)[number]

export default function ComboboxMultiple() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Reviewers</FieldLabel>
      <Combobox
        items={teammates}
        multiple
        defaultValue={[teammates[0], teammates[7]]}
      >
        <ComboboxChips>
          <ComboboxValue>
            {(value: Teammate[]) => (
              <>
                {value.map((teammate) => (
                  <ComboboxChip key={teammate.value} aria-label={teammate.label}>
                    {teammate.label}
                  </ComboboxChip>
                ))}
                <ComboboxInput
                  placeholder={value.length > 0 ? undefined : "Add reviewers…"}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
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

"use client"

import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from "@/registry/default/ui/autocomplete"

const cities = [
  { label: "Amsterdam, Netherlands", value: "ams" },
  { label: "Berlin, Germany", value: "ber" },
  { label: "Lisbon, Portugal", value: "lis" },
  { label: "Osaka, Japan", value: "osa" },
]

const fields = [
  { label: "Small", size: "sm", disabled: false, invalid: false },
  { label: "Default", size: "default", disabled: false, invalid: false },
  { label: "Large", size: "lg", disabled: false, invalid: false },
  { label: "Disabled", size: "default", disabled: true, invalid: false },
  { label: "Invalid", size: "default", disabled: false, invalid: true },
] as const

export default function AutocompleteSizes() {
  return (
    <div className="grid w-full max-w-64 gap-4">
      {fields.map((field) => (
        <div key={field.label} className="grid gap-1.5">
          <span aria-hidden="true" className="text-sm font-medium">
            {field.label}
          </span>
          <Autocomplete items={cities} disabled={field.disabled}>
            <AutocompleteInput
              size={field.size}
              placeholder="Enter a city"
              aria-label={`${field.label} destination city`}
              aria-invalid={field.invalid || undefined}
            />
            <AutocompletePopup>
              <AutocompleteEmpty>
                No suggestions. You can still use this city.
              </AutocompleteEmpty>
              <AutocompleteList>
                {(city) => (
                  <AutocompleteItem key={city.value} value={city}>
                    {city.label}
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </Autocomplete>
        </div>
      ))}
    </div>
  )
}

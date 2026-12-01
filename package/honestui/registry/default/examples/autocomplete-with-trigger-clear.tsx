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
  { label: "Barcelona, Spain", value: "bcn" },
  { label: "Berlin, Germany", value: "ber" },
  { label: "Cape Town, South Africa", value: "cpt" },
  { label: "Lisbon, Portugal", value: "lis" },
  { label: "Melbourne, Australia", value: "mel" },
  { label: "Mexico City, Mexico", value: "mex" },
  { label: "Montreal, Canada", value: "yul" },
  { label: "Osaka, Japan", value: "osa" },
  { label: "Seoul, South Korea", value: "sel" },
]

export default function AutocompleteWithTriggerClear() {
  return (
    <div className="w-full max-w-64">
      <Autocomplete items={cities}>
        <AutocompleteInput
          placeholder="Enter a city"
          aria-label="Destination city"
          showTrigger
          showClear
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
  )
}

"use client"

import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"

import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteStatus,
} from "@/registry/default/ui/autocomplete"

const limit = 5

const countries = [
  "Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile",
  "Colombia", "Denmark", "Egypt", "Finland", "France", "Germany", "Ghana",
  "Greece", "Iceland", "India", "Indonesia", "Ireland", "Italy", "Japan",
  "Kenya", "Malaysia", "Mexico", "Morocco", "Netherlands", "New Zealand",
  "Nigeria", "Norway", "Peru", "Philippines", "Poland", "Portugal",
  "Singapore", "South Africa", "South Korea", "Spain", "Sweden",
  "Switzerland", "Thailand", "Turkey", "United Kingdom", "United States",
  "Vietnam",
].map((label) => ({ label, value: label }))

export default function AutocompleteLimit() {
  const [value, setValue] = React.useState("")
  const { contains } = AutocompletePrimitive.useFilter({ sensitivity: "base" })

  const matches = countries.filter((country) =>
    contains(country.label, value.trim())
  ).length
  const hidden = Math.max(0, matches - limit)

  return (
    <div className="w-full max-w-64">
      <Autocomplete
        items={countries}
        value={value}
        onValueChange={setValue}
        limit={limit}
        openOnInputClick
      >
        <AutocompleteInput
          placeholder="Enter a country"
          aria-label="Destination country"
        />
        <AutocompletePopup>
          <AutocompleteEmpty>
            No suggestions. You can still use this country.
          </AutocompleteEmpty>
          <AutocompleteList>
            {(country) => (
              <AutocompleteItem key={country.value} value={country}>
                {country.label}
              </AutocompleteItem>
            )}
          </AutocompleteList>
          {hidden > 0 && (
            <AutocompleteStatus>
              {hidden} more. Keep typing to narrow the list.
            </AutocompleteStatus>
          )}
        </AutocompletePopup>
      </Autocomplete>
    </div>
  )
}

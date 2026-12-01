"use client"

import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from "@/registry/default/ui/autocomplete"

type City = { label: string; value: string }
type Region = { region: string; items: City[] }

const regions: Region[] = [
  {
    region: "Recent",
    items: [{ label: "Lisbon, Portugal", value: "recent-lis" }],
  },
  {
    region: "Europe",
    items: [
      { label: "Amsterdam, Netherlands", value: "ams" },
      { label: "Barcelona, Spain", value: "bcn" },
      { label: "Berlin, Germany", value: "ber" },
      { label: "Vienna, Austria", value: "vie" },
    ],
  },
  {
    region: "Asia Pacific",
    items: [
      { label: "Melbourne, Australia", value: "mel" },
      { label: "Osaka, Japan", value: "osa" },
      { label: "Seoul, South Korea", value: "sel" },
      { label: "Taipei, Taiwan", value: "tpe" },
    ],
  },
]

export default function AutocompleteGrouped() {
  return (
    <div className="w-full max-w-64">
      <Autocomplete items={regions} openOnInputClick>
        <AutocompleteInput
          placeholder="Enter a city"
          aria-label="Destination city"
        />
        <AutocompletePopup>
          <AutocompleteEmpty>
            No suggestions. You can still use this city.
          </AutocompleteEmpty>
          <AutocompleteList>
            {(group: Region) => (
              <AutocompleteGroup key={group.region} items={group.items}>
                <AutocompleteGroupLabel>{group.region}</AutocompleteGroupLabel>
                <AutocompleteCollection>
                  {(city: City) => (
                    <AutocompleteItem key={city.value} value={city}>
                      {city.label}
                    </AutocompleteItem>
                  )}
                </AutocompleteCollection>
              </AutocompleteGroup>
            )}
          </AutocompleteList>
        </AutocompletePopup>
      </Autocomplete>
    </div>
  )
}

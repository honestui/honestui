import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompleteSeparator,
  AutocompleteStatus,
} from "@/registry/default/ui/autocomplete"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "autocomplete",
  element: "hui-autocomplete",
  parts: {
    "[data-hui-root] > div:has(> [data-slot=input-control])": "autocomplete-field",
    // Input and ScrollArea parts that AutocompleteInput and AutocompleteList render with classes of their own.
    "[data-slot=input-control]": "autocomplete-control",
    "[data-slot=autocomplete-positioner] > span": "autocomplete-popup-frame",
    "[data-slot=autocomplete-popup] div:has(> [data-slot=scroll-area-viewport])": "autocomplete-scroll-area",
    "[data-slot=autocomplete-popup] [data-slot=scroll-area-viewport]": "autocomplete-viewport",
  },
  axes: {
    size: { values: ["default", "sm", "lg"], on: "autocomplete-field" },
  },
  render: ({ size }) => (
    <Root name="autocomplete">
      <Autocomplete open defaultValue="Ap">
        <AutocompleteInput size={size as never} showTrigger showClear placeholder="Search fruit" />
        <AutocompletePopup>
          <AutocompleteStatus>3 results</AutocompleteStatus>
          <AutocompleteEmpty>No fruit found.</AutocompleteEmpty>
          <AutocompleteList>
            <AutocompleteGroup>
              <AutocompleteGroupLabel>Fruit</AutocompleteGroupLabel>
              <AutocompleteItem value="Apple">Apple</AutocompleteItem>
              <AutocompleteItem value="Apricot" disabled>
                Apricot
              </AutocompleteItem>
            </AutocompleteGroup>
            <AutocompleteSeparator />
            <AutocompleteGroup>
              <AutocompleteGroupLabel>Vegetables</AutocompleteGroupLabel>
              <AutocompleteItem value="Asparagus">Asparagus</AutocompleteItem>
            </AutocompleteGroup>
          </AutocompleteList>
        </AutocompletePopup>
      </Autocomplete>
    </Root>
  ),
})

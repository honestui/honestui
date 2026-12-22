import { Search as SearchIcon } from "honestui/icons"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator,
  ComboboxStatus,
} from "@/registry/default/ui/combobox"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "combobox",
  element: "hui-combobox",
  parts: {
    "[data-hui-root] > div:has(> [data-slot=input-control])": "combobox-field",
    // Input and ScrollArea parts that ComboboxInput and ComboboxList render with classes of their own.
    "[data-slot=input-control]": "combobox-control",
    "[data-slot=combobox-chip] > span": "combobox-chip-label",
    "[data-slot=combobox-positioner] > span": "combobox-popup-frame",
    "[data-slot=combobox-popup] div:has(> [data-slot=scroll-area-viewport])": "combobox-scroll-area",
    "[data-slot=combobox-popup] [data-slot=scroll-area-viewport]": "combobox-viewport",
    "[data-slot=combobox-item] > div": "combobox-item-label",
    "[data-slot=combobox-item] > span": "combobox-item-indicator",
    // The item sizes any svg whose class has no "size-" in it, so the name keeps one.
    "[data-slot=combobox-item] > span > svg": "combobox-item-check",
  },
  axes: {
    startAddon: { values: [false, true], on: "combobox-field", attr: "data-start-addon" },
    multiple: [false, true],
    size: ["default", "sm", "lg"],
  },
  render: ({ startAddon, multiple, size }) => (
    <Root name="combobox">
      <Combobox
        open
        multiple={multiple as never}
        defaultValue={(multiple ? ["Apple"] : "Apple") as never}
      >
        {multiple ? (
          <ComboboxChips>
            <ComboboxChip>Apple</ComboboxChip>
            <ComboboxInput size={size as never} startAddon={startAddon ? <SearchIcon /> : undefined} placeholder="Add a fruit" />
          </ComboboxChips>
        ) : (
          <ComboboxInput size={size as never} startAddon={startAddon ? <SearchIcon /> : undefined} showClear placeholder="Pick a fruit" />
        )}
        <ComboboxPopup>
          <ComboboxStatus>3 results</ComboboxStatus>
          <ComboboxEmpty>No fruit found.</ComboboxEmpty>
          <ComboboxList>
            <ComboboxGroup>
              <ComboboxGroupLabel>Fruit</ComboboxGroupLabel>
              <ComboboxItem value="Apple">Apple</ComboboxItem>
              <ComboboxItem value="Pear" disabled>
                Pear
              </ComboboxItem>
            </ComboboxGroup>
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxGroupLabel>Vegetables</ComboboxGroupLabel>
              <ComboboxItem value="Carrot">Carrot</ComboboxItem>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Root>
  ),
})

import type { ReactNode } from "react"
import { Apple as AppleIcon } from "honestui/icons"

import { Select } from "@/registry/default/ui/select"

import { fixture, Root } from "../fixture"

const parts = {
  "[data-slot=select-item] > svg": "select-item-indicator",
  // The checkbox that a multiple Select renders inside each item.
  "[data-slot=select-item] > [data-slot=select-item-indicator]": "select-item-checkbox",
  "[data-slot=select-item] > [data-slot=select-item-indicator] > svg": "select-item-checkbox-indicator",
  "[data-slot=select-value-chip] > span": "select-value-chip-icon",
}

function items() {
  return (
    <Select.Content searchPlaceholder="Search fruit">
      <Select.Group>
        <Select.Label>Fruit</Select.Label>
        <Select.Item value="apple" leadingIcon={<AppleIcon />}>
          Apple
        </Select.Item>
        <Select.Item value="pear">Pear</Select.Item>
      </Select.Group>
      <Select.Separator />
      <Select.Group>
        <Select.Label>Vegetables</Select.Label>
        <Select.Item value="carrot" disabled>
          Carrot
        </Select.Item>
      </Select.Group>
    </Select.Content>
  )
}

// jsdom has no layout. Report a narrow value so the "+1" overflow count renders.
function Narrow({ children }: { children: ReactNode }) {
  const original = globalThis.ResizeObserver
  globalThis.ResizeObserver = class extends original {
    constructor(private report: ResizeObserverCallback) {
      super(report)
    }
    observe(element: Element) {
      if (!element.matches("[data-slot=select-value]")) return
      this.report([{ contentRect: { width: 130 } } as ResizeObserverEntry], this)
      globalThis.ResizeObserver = original
    }
  }
  return children
}

export default fixture({
  name: "select",
  element: "hui-select",
  parts,
  axes: {
    size: { values: ["medium", "small", "large"], on: "select-trigger" },
    variant: { values: ["outline", "text"], on: "select-trigger" },
    // The trigger's class reads data-[multiselectable=true], so the value is the string React renders.
    multiple: { values: ["false", "true"], on: "select-trigger", attr: "data-multiselectable", modifier: false },
    placeholder: { values: [false, true], on: "select-value", modifier: false },
    autocomplete: [false, true],
  },
  render: ({ size, variant, multiple, placeholder, autocomplete }) => (
    <Root name="select">
      <Select
        open
        multiple={(multiple === "true") as never}
        autocomplete={autocomplete as never}
        defaultSearchValue={autocomplete ? "pe" : undefined}
        defaultValue={(placeholder ? undefined : multiple === "true" ? ["apple"] : "apple") as never}
      >
        <Select.Trigger size={size === "large" ? "lg" : size as never} variant={variant as never}>
          <Select.Value placeholder="Pick a fruit" />
        </Select.Trigger>
        {items()}
      </Select>
    </Root>
  ),
  groups: [
    {
      parts,
      render: () => (
        <Root name="select">
          <Narrow>
            <Select open multiple defaultValue={["apple", "pear"]}>
              <Select.Trigger>
                <Select.Value placeholder="Pick fruit" />
              </Select.Trigger>
              {items()}
            </Select>
          </Narrow>
        </Root>
      ),
    },
  ],
})

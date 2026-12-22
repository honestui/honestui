import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
  NumberFieldSteppers,
} from "@/registry/default/ui/number-field"

import { fixture } from "../fixture"

export default fixture({
  name: "number-field",
  element: "hui-number-field",
  parts: {
    // A Label with the scrub cursor merged into its classes.
    "[data-slot=number-field-scrub-area] > label": "number-field-label",
  },
  axes: {
    size: { values: ["default", "sm", "lg"], on: "number-field", attr: "data-size", modifier: false },
  },
  render: ({ size }) => (
    <NumberField size={size as never} defaultValue={2} min={1}>
      <NumberFieldScrubArea label="Quantity" />
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  ),
  groups: [
    {
      render: () => (
        <NumberField defaultValue={2} min={1}>
          <NumberFieldGroup>
            <NumberFieldInput aria-label="Guests" />
            <NumberFieldSteppers incrementLabel="Add a guest" decrementLabel="Remove a guest" />
          </NumberFieldGroup>
        </NumberField>
      ),
    },
  ],
})

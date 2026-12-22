import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldHelperSlot,
  FieldItem,
  FieldLabel,
  FieldSeparator,
} from "@/registry/default/ui/field"

import { fixture } from "../fixture"

export default fixture({
  name: "field",
  element: "hui-field",
  parts: {
    "span[data-slot=field-control]": "field-control-wrapper",
  },
  axes: {
    orientation: { values: ["vertical", "horizontal", "responsive"], on: "field" },
    size: { values: ["default", "sm", "lg"], on: "field-control" },
    type: { values: ["text", "search", "file"], on: "field-control", attr: "type", modifier: false },
  },
  render: ({ orientation, size, type }) => (
    <Field orientation={orientation as never}>
      <FieldLabel required>Email</FieldLabel>
      <FieldControl size={size as never} type={type as string} placeholder="name@example.com" />
      <FieldHelperSlot>
        <FieldDescription>Receipts are sent to this address.</FieldDescription>
        <FieldError match>Enter a valid email address.</FieldError>
      </FieldHelperSlot>
    </Field>
  ),
  groups: [
    {
      parts: {
        "[data-slot=field-separator] > div": "field-separator-line",
        "[data-slot=field-separator] > span": "field-separator-label",
      },
      render: () => (
        <FieldGroup>
          <Field>
            <FieldItem>
              <FieldLabel>Email me product updates</FieldLabel>
            </FieldItem>
          </Field>
          <FieldSeparator>or</FieldSeparator>
          <Field>
            <FieldLabel>Phone</FieldLabel>
          </Field>
        </FieldGroup>
      ),
    },
  ],
})

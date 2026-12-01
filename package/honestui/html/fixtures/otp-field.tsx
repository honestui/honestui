import {
  OTPField,
  OTPFieldGroup,
  OTPFieldInput,
  OTPFieldSeparator,
} from "@/registry/default/ui/otp-field"

import { fixture } from "../fixture"

// The group reads `data-size` from the field, so the attribute selects the size.
const axes = {
  size: { values: ["default", "sm", "lg"], on: "otp-field", attr: "data-size", modifier: false },
}

export default fixture({
  name: "otp-field",
  element: "hui-otp-field",
  parts: {
    "[data-slot=otp-field-separator] > span": "otp-field-separator-line",
  },
  axes,
  render: ({ size }) => (
    <OTPField length={6} size={size as never} aria-label="Verification code">
      <OTPFieldGroup>
        <OTPFieldInput />
        <OTPFieldInput />
        <OTPFieldInput />
      </OTPFieldGroup>
      <OTPFieldSeparator />
      <OTPFieldGroup>
        <OTPFieldInput />
        <OTPFieldInput />
        <OTPFieldInput />
      </OTPFieldGroup>
    </OTPField>
  ),
  groups: [
    {
      axes,
      render: ({ size }) => <OTPField length={4} size={size as never} aria-label="Verification code" />,
    },
  ],
})

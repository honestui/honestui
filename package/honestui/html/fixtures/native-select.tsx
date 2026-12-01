import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/registry/default/ui/native-select"

import { fixture } from "../fixture"

export default fixture({
  name: "native-select",
  axes: {
    size: { values: ["default", "sm", "lg"], on: "native-select-wrapper" },
    variant: { values: ["outline", "text"], on: "native-select" },
  },
  render: ({ size, variant }) => (
    <NativeSelect size={size as never} variant={variant as never} defaultValue="eur">
      <NativeSelectOption value="usd">US dollar</NativeSelectOption>
      <NativeSelectOptGroup label="Europe">
        <NativeSelectOption value="eur">Euro</NativeSelectOption>
        <NativeSelectOption value="gbp">Pound sterling</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>
  ),
})

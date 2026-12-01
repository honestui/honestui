import {
  Laptop as LaptopIcon,
  Moon as MoonIcon,
  Sun as SunIcon,
} from "honestui/icons"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"

const themes = [
  { label: "System", value: "system", leadingIcon: <LaptopIcon /> },
  { label: "Light", value: "light", leadingIcon: <SunIcon /> },
  { label: "Dark", value: "dark", leadingIcon: <MoonIcon /> },
]

export default function SelectWithIcons() {
  return (
    <Field className="w-full max-w-64">
      <FieldLabel>Theme</FieldLabel>
      <Select items={themes} defaultValue="system">
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectPopup>
          {themes.map(({ label, value, leadingIcon }) => (
            <SelectItem key={value} value={value} leadingIcon={leadingIcon}>
              {label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  )
}

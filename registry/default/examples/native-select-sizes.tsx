import { Label } from "@/registry/default/ui/label"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/default/ui/native-select"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function NativeSelectSizes() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-3 sm:items-end">
      {sizes.map(({ size, label }) => (
        <div key={size} className="grid gap-2">
          <Label htmlFor={`rows-${size}`}>{label}</Label>
          <NativeSelect id={`rows-${size}`} size={size} defaultValue="25">
            <NativeSelectOption value="10">10 rows</NativeSelectOption>
            <NativeSelectOption value="25">25 rows</NativeSelectOption>
            <NativeSelectOption value="50">50 rows</NativeSelectOption>
            <NativeSelectOption value="100">100 rows</NativeSelectOption>
          </NativeSelect>
        </div>
      ))}
    </div>
  )
}

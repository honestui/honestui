import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function InputSizes() {
  const id = useId()

  return (
    <div className="grid w-full max-w-2xl items-end gap-4 sm:grid-cols-3">
      {sizes.map(({ size, label }) => (
        <div key={size} className="grid gap-2">
          <Label htmlFor={`${id}-${size}`}>{label}</Label>
          <Input id={`${id}-${size}`} size={size} placeholder="Ada Lovelace" />
        </div>
      ))}
    </div>
  )
}

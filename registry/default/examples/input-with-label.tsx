import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputWithLabel() {
  const id = useId()
  return (
    <div className="w-full max-w-80 flex flex-col items-start gap-[var(--hui-field-gap,6px)]">
      <Label htmlFor={id}>Email</Label>
      <Input
        id={id}
        type="email"
        placeholder="you@example.com"
      />
    </div>
  )
}

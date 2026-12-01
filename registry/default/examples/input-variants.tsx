import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputVariants() {
  const id = useId()

  return (
    <div className="grid w-full max-w-lg gap-6 sm:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-default`}>Default</Label>
        <Input id={`${id}-default`} defaultValue="Launch plan" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-borderless`}>Borderless</Label>
        <Input
          id={`${id}-borderless`}
          variant="borderless"
          defaultValue="Launch plan"
        />
      </div>
    </div>
  )
}

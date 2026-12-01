import { useId } from "react"

import { Checkbox } from "@/registry/default/ui/checkbox"
import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function LabelDisabled() {
  const id = useId()

  return (
    <div className="grid w-full max-w-64 gap-4">
      <div className="grid gap-2">
        <Label
          htmlFor={id}
          className="text-[var(--hui-color-foreground-base-tertiary)]"
        >
          Company
        </Label>
        <Input id={id} defaultValue="Aurora Labs" disabled />
      </div>
      <Label>
        <Checkbox disabled />
        Email me a receipt
      </Label>
    </div>
  )
}

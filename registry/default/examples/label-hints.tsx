import { useId } from "react"
import { Lock as LockIcon } from "honestui/icons"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function LabelHints() {
  const id = useId()

  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-name`}>
          <span>
            Name <span aria-hidden="true">*</span>
          </span>
        </Label>
        <Input id={`${id}-name`} autoComplete="name" required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-company`}>
          <span>
            Company{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
        </Label>
        <Input id={`${id}-company`} autoComplete="organization" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-card`}>
          <LockIcon className="size-3.5" aria-hidden="true" />
          Card number
        </Label>
        <Input
          id={`${id}-card`}
          inputMode="numeric"
          autoComplete="cc-number"
        />
      </div>
    </div>
  )
}

import { useId } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputStates() {
  const id = useId()

  return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-3">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-error`}>Error</Label>
        <Input
          id={`${id}-error`}
          type="email"
          defaultValue="ada@example"
          aria-invalid="true"
          aria-describedby={`${id}-error-text`}
        />
        <p
          id={`${id}-error-text`}
          className="text-xs text-[var(--hui-color-foreground-danger-primary)]"
        >
          Add the rest of the address.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-read-only`}>Read-only</Label>
        <Input
          id={`${id}-read-only`}
          defaultValue="CUS-20418"
          readOnly
          aria-describedby={`${id}-read-only-text`}
        />
        <p
          id={`${id}-read-only-text`}
          className="text-xs text-muted-foreground"
        >
          You can select and copy it.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-disabled`}>Disabled</Label>
        <Input
          id={`${id}-disabled`}
          defaultValue="Aurora Labs"
          disabled
          aria-describedby={`${id}-disabled-text`}
        />
        <p id={`${id}-disabled-text`} className="text-xs text-muted-foreground">
          Ask an owner to change it.
        </p>
      </div>
    </div>
  )
}

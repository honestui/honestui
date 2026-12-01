import { useId } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"

export default function InputGroupStates() {
  const id = useId()

  return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-error`}>Store address</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>shop.example/</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id={`${id}-error`}
            defaultValue="my store"
            aria-invalid="true"
            aria-describedby={`${id}-error-text`}
          />
        </InputGroup>
        <p
          id={`${id}-error-text`}
          className="text-xs text-[var(--hui-color-foreground-danger-primary)]"
        >
          Use letters, numbers, and hyphens only.
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-disabled`}>Custom domain</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id={`${id}-disabled`}
            placeholder="store.com"
            disabled
            aria-describedby={`${id}-disabled-text`}
          />
        </InputGroup>
        <p
          id={`${id}-disabled-text`}
          className="text-xs text-muted-foreground"
        >
          Included in the Team plan.
        </p>
      </div>
    </div>
  )
}

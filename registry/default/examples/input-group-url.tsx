import { useId } from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"

export default function InputGroupUrl() {
  const id = useId()

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-address`}>Store address</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>shop.example/</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id={`${id}-address`}
            name="slug"
            placeholder="my-store"
            spellCheck={false}
          />
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-price`}>Price</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id={`${id}-price`}
            name="price"
            inputMode="decimal"
            defaultValue="24.00"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>per item</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}

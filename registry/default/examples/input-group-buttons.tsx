"use client"

import * as React from "react"
import { Eye as EyeIcon, EyeOff as EyeOffIcon } from "honestui/icons"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"

export default function InputGroupButtons() {
  const id = React.useId()
  const [visible, setVisible] = React.useState(false)
  const [code, setCode] = React.useState("SPRING10")
  const [status, setStatus] = React.useState("")

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-2">
        <Label htmlFor={`${id}-password`}>Password</Label>
        <InputGroup>
          <InputGroupInput
            id={`${id}-password`}
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            defaultValue="correct-horse"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="Show password"
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-code`}>Discount code</Label>
        <InputGroup>
          <InputGroupInput
            id={`${id}-code`}
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              variant="secondary"
              disabled={!code}
              onClick={() => setStatus(`${code} applied.`)}
            >
              Apply
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <p className="min-h-5 text-sm text-muted-foreground" role="status">
          {status}
        </p>
      </div>
    </div>
  )
}

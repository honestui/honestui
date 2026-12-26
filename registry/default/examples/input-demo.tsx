"use client"

import { useId, useState } from "react"

import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputDemo() {
  const id = useId()

  const [invalid, setInvalid] = useState(false)
  return (
    <div className="grid w-full max-w-80 gap-[var(--hui-field-gap,6px)]">
      <Label htmlFor={id}>Email address</Label>
      <Input
        id={id}
        type="email"
        autoComplete="email"
        placeholder="ada@example.com"
        aria-describedby={id + "-hint"}
        aria-invalid={invalid}
        onBlur={(event) =>
          setInvalid(event.currentTarget.validity.typeMismatch)
        }
        onChange={(event) => {
          if (event.currentTarget.validity.valid) setInvalid(false)
        }}
      />
      <p
        role="status"
        id={id + "-hint"}
        className={
          invalid
            ? "text-[13px] text-[var(--hui-color-foreground-danger-primary)]"
            : "text-[13px] text-[var(--hui-color-foreground-base-secondary)]"
        }
      >
        {invalid
          ? "Use the format name@example.com."
          : "We’ll send your sign-in link here."}
      </p>
    </div>
  )
}

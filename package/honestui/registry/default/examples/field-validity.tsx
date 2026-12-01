"use client"

import { Check as CheckIcon, Circle as CircleIcon } from "honestui/icons"

import {
  Field,
  FieldControl,
  FieldLabel,
  FieldValidity,
} from "@/registry/default/ui/field"

const rules = [
  { label: "At least 12 characters", test: (value: string) => value.length >= 12 },
  { label: "A number", test: (value: string) => /\d/.test(value) },
  { label: "A capital letter", test: (value: string) => /[A-Z]/.test(value) },
]

export default function FieldValidityDemo() {
  return (
    <Field
      className="w-full max-w-72 gap-3"
      validationMode="onChange"
      validate={(value) =>
        rules.every((rule) => rule.test(String(value ?? "")))
          ? null
          : "The password does not meet every rule."
      }
    >
      <FieldLabel>New password</FieldLabel>
      <FieldControl type="password" autoComplete="new-password" />
      <FieldValidity>
        {({ value }) => (
          <ul className="grid gap-1 text-xs" aria-label="Password rules">
            {rules.map((rule) => {
              const met = rule.test(String(value ?? ""))
              const Icon = met ? CheckIcon : CircleIcon
              return (
                <li
                  key={rule.label}
                  className={
                    met
                      ? "flex items-center gap-2 text-[var(--hui-color-foreground-success-primary)]"
                      : "flex items-center gap-2 text-muted-foreground"
                  }
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  {rule.label}
                  <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
                </li>
              )
            })}
          </ul>
        )}
      </FieldValidity>
    </Field>
  )
}

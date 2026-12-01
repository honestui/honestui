"use client"

import * as React from "react"

import { Checkbox } from "@/registry/default/ui/checkbox"
import { CheckboxGroup } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

const emails = [
  { id: "comments", name: "Comments" },
  { id: "mentions", name: "Mentions" },
  { id: "summary", name: "Weekly summary" },
]

export default function CheckboxGroupParentDemo() {
  const [value, setValue] = React.useState<string[]>([])

  return (
    <CheckboxGroup
      aria-labelledby="email-caption"
      value={value}
      onValueChange={setValue}
      allValues={emails.map((email) => email.id)}
    >
      <Label id="email-caption">
        <Checkbox name="emails" parent />
        All emails
      </Label>

      {emails.map((email) => (
        <Label key={email.id} className="ms-4">
          <Checkbox value={email.id} />
          {email.name}
        </Label>
      ))}
    </CheckboxGroup>
  )
}

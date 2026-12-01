"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Field, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import {
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"
import { Textarea } from "@/registry/default/ui/textarea"

export default function PopoverDemo() {
  const [sent, setSent] = React.useState(false)

  return (
    <Popover onOpenChange={(open) => open && setSent(false)}>
      <PopoverTrigger render={<Button variant="secondary" />}>
        Give feedback
      </PopoverTrigger>
      <PopoverPopup className="w-80">
        <div className="mb-4">
          <PopoverTitle>Send us feedback</PopoverTitle>
          <PopoverDescription role="status">
            {sent
              ? "Thanks. We read every message."
              : "Tell us what would make this page better."}
          </PopoverDescription>
        </div>
        <Form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            event.currentTarget.reset()
            setSent(true)
          }}
        >
          <Field name="feedback">
            <FieldLabel>Message</FieldLabel>
            <Textarea placeholder="The export button is hard to find" />
          </Field>
          <Button type="submit">Send feedback</Button>
        </Form>
      </PopoverPopup>
    </Popover>
  )
}

"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldError, FieldLabel } from "@/registry/default/ui/field"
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
  const [status, setStatus] = React.useState<"idle" | "invalid" | "sent">("idle")

  return (
    <Popover onOpenChange={(open) => open && setStatus("idle")}>
      <PopoverTrigger render={<Button variant="secondary" />}>
        Give feedback
      </PopoverTrigger>
      <PopoverPopup className="w-80">
        <div className="mb-3">
          <PopoverTitle>Send us feedback</PopoverTitle>
          <PopoverDescription role="status">
            {status === "sent"
              ? "Thanks for trying the demo."
              : "Tell us what would make this page better."}
          </PopoverDescription>
        </div>
        <Form
          noValidate
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            const input = event.currentTarget.elements.namedItem("feedback")
            if (!(input instanceof HTMLTextAreaElement)) return
            if (!input.value.trim()) {
              setStatus("invalid")
              input.focus()
              return
            }
            event.currentTarget.reset()
            setStatus("sent")
          }}
        >
          <Field name="feedback" invalid={status === "invalid"}>
            <FieldLabel required>Message</FieldLabel>
            <FieldControl
              required
              onChange={() => setStatus("idle")}
              render={<Textarea placeholder="The export button is hard to find" />}
            />
            <FieldError>Write a message before sending.</FieldError>
          </Field>
          <Button type="submit" className="justify-self-end">Send feedback</Button>
        </Form>
      </PopoverPopup>
    </Popover>
  )
}

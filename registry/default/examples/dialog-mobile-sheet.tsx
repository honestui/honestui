"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import { Input } from "@/registry/default/ui/input"

export default function DialogMobileSheet() {
  const [open, setOpen] = React.useState(false)
  const [note, setNote] = React.useState("")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="grid w-full max-w-xs justify-items-center gap-3">
        <p role="status" className="text-sm [overflow-wrap:anywhere] empty:hidden">{note}</p>
        <DialogTrigger render={<Button variant="secondary" />}>
          {note ? "Edit payment note" : "Add a payment note"}
        </DialogTrigger>
      </div>
      <DialogPopup mobileLayout="sheet">
        <Form
          className="grid"
          onSubmit={(event) => {
            event.preventDefault()
            setNote(String(new FormData(event.currentTarget).get("note")).trim())
            setOpen(false)
          }}
        >
          <DialogHeader>
            <DialogTitle>Payment note</DialogTitle>
            <DialogDescription>Add a private note to invoice 1042.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <Field name="note">
              <FieldLabel required>Note</FieldLabel>
              <Input key={note} defaultValue={note} required pattern={".*\\S.*"} placeholder="Paid by bank transfer" />
              <FieldError>Enter a payment note.</FieldError>
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit">Save note</Button>
          </DialogFooter>
        </Form>
      </DialogPopup>
    </Dialog>
  )
}

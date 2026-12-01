"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

export default function SheetDemo() {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("Alex Morgan")

  return (
    <div className="flex flex-col items-center gap-3">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="secondary" />}>
          Edit profile
        </SheetTrigger>
        <SheetPopup>
          <Form
            className="flex flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              const data = new FormData(event.currentTarget)
              setName(String(data.get("name")))
              setOpen(false)
            }}
          >
            <SheetHeader>
              <SheetTitle>Edit profile</SheetTitle>
              <SheetDescription>
                Other people in your workspace see these details.
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4">
              <Field name="name">
                <FieldLabel>Name</FieldLabel>
                <FieldControl defaultValue={name} required />
              </Field>
              <Field name="role">
                <FieldLabel>Role</FieldLabel>
                <FieldControl defaultValue="Product designer" />
              </Field>
            </div>
            <SheetFooter>
              <SheetClose render={<Button variant="ghost" />}>
                Cancel
              </SheetClose>
              <Button type="submit">Save changes</Button>
            </SheetFooter>
          </Form>
        </SheetPopup>
      </Sheet>
      <p className="text-sm text-muted-foreground" role="status">
        Signed in as {name}
      </p>
    </div>
  )
}

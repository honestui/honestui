"use client"

import * as React from "react"
import { User } from "honestui/icons"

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
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"

export default function DialogDemo() {
  const [open, setOpen] = React.useState(false)
  const [profile, setProfile] = React.useState({
    name: "Sam Rivera",
    username: "samrivera",
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="flex w-full max-w-sm flex-wrap items-center gap-3 rounded-[var(--hui-radius-3)] border bg-background p-4 shadow-[var(--hui-shadow-feather)]">
        <span className="grid size-10 place-items-center rounded-full bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]">
          <User aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1 basis-28 [overflow-wrap:anywhere]" role="status">
          <p className="text-sm font-medium">{profile.name}</p>
          <p className="text-xs text-muted-foreground">@{profile.username}</p>
        </div>
        <DialogTrigger render={<Button size="sm" variant="outline" />}>
          Open Dialog
        </DialogTrigger>
      </div>
      <DialogPopup className="sm:max-w-sm">
        <Form
          className="grid"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            setProfile({
              name: String(data.get("name")),
              username: String(data.get("username")),
            })
            setOpen(false)
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              These details appear on your workspace profile.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <Field name="name">
              <FieldLabel required>Name</FieldLabel>
              <FieldControl key={profile.name} defaultValue={profile.name} autoComplete="name" required />
            </Field>
            <Field name="username">
              <FieldLabel required>Username</FieldLabel>
              <FieldControl key={profile.username} defaultValue={profile.username} autoComplete="username" required />
            </Field>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>
              Cancel
            </DialogClose>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </Form>
      </DialogPopup>
    </Dialog>
  )
}

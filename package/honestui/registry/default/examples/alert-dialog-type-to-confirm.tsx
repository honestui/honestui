"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/default/ui/alert-dialog"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"

const projectName = "customer-portal"

export default function AlertDialogTypeToConfirm() {
  const [open, setOpen] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [status, setStatus] = React.useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setTyped("")
        }}
      >
        <AlertDialogTrigger render={<Button variant="destructive-outline" />}>
          Delete project
        </AlertDialogTrigger>
        <AlertDialogPopup>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (typed !== projectName) return
              setOpen(false)
              setStatus(`${projectName} was deleted.`)
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {projectName}?</AlertDialogTitle>
              <AlertDialogDescription>
                This deletes 214 files and every deployment. You cannot undo it.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogBody>
              <Field>
                <FieldLabel>Type {projectName} to confirm</FieldLabel>
                <FieldControl
                  autoComplete="off"
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                />
              </Field>
            </AlertDialogBody>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="ghost" />}>
                Keep project
              </AlertDialogClose>
              <Button
                type="submit"
                variant="destructive"
                disabled={typed !== projectName}
              >
                Delete project
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogPopup>
      </AlertDialog>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </div>
  )
}

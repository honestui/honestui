"use client"

import * as React from "react"
import { LoaderCircle as LoaderCircleIcon } from "honestui/icons"

import { Alert, AlertTitle } from "@/registry/default/ui/alert"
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

type Status = "idle" | "pending" | "failed" | "done"

export default function AlertDialogAsync() {
  const [open, setOpen] = React.useState(false)
  const [status, setStatus] = React.useState<Status>("idle")
  const attempts = React.useRef(0)

  React.useEffect(() => {
    if (status !== "pending") return
    // Stands in for a request. The first attempt fails so the error is visible.
    const timeout = setTimeout(() => {
      attempts.current += 1
      if (attempts.current === 1) {
        setStatus("failed")
      } else {
        setStatus("done")
        setOpen(false)
      }
    }, 1200)
    return () => clearTimeout(timeout)
  }, [status])

  const pending = status === "pending"

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          // Keep the dialog open until the request finishes.
          if (pending) return
          if (next) {
            attempts.current = 0
            setStatus("idle")
          }
          setOpen(next)
        }}
      >
        <AlertDialogTrigger render={<Button variant="outline" />}>
          Remove Dana from the workspace
        </AlertDialogTrigger>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Dana Okafor?</AlertDialogTitle>
            <AlertDialogDescription>
              Dana loses access right away. Their 12 open tasks move to you.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {status === "failed" && (
            <AlertDialogBody>
              <Alert variant="error">
                <AlertTitle>Dana was not removed. Try again.</AlertTitle>
              </Alert>
            </AlertDialogBody>
          )}
          <AlertDialogFooter>
            <AlertDialogClose
              disabled={pending}
              render={<Button variant="ghost" />}
            >
              Keep Dana
            </AlertDialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              aria-busy={pending}
              onClick={() => setStatus("pending")}
            >
              {pending && (
                <LoaderCircleIcon
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              )}
              Remove Dana
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status === "done" ? "Dana was removed." : ""}
      </p>
    </div>
  )
}

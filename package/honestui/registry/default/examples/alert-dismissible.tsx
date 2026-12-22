"use client"

import * as React from "react"
import { Info as InfoIcon } from "honestui/icons"

import {
  Alert,
  AlertClose,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"
import { Button } from "@/registry/default/ui/button"

export default function AlertDismissible() {
  const list = React.useRef<HTMLDivElement>(null)
  const [exportsOpen, setExportsOpen] = React.useState(true)
  const [archiveOpen, setArchiveOpen] = React.useState(true)

  // After an action disappears, move focus to the next available one.
  function focusFirst() {
    requestAnimationFrame(() => list.current?.querySelector("button")?.focus())
  }

  return (
    <div ref={list} className="grid w-full max-w-lg gap-3">
      <Alert variant="info" open={exportsOpen} onOpenChange={setExportsOpen}>
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Exports now include comments</AlertTitle>
        <AlertDescription>Turn this off in export settings.</AlertDescription>
        <AlertClose aria-label="Dismiss export notice" onClick={focusFirst} />
      </Alert>
      <Alert open={archiveOpen} onOpenChange={setArchiveOpen}>
        <AlertTitle>You are viewing an archived project</AlertTitle>
        <AlertClose aria-label="Dismiss archive notice" onClick={focusFirst} />
      </Alert>
      {!exportsOpen && !archiveOpen && (
        <Button
          className="justify-self-center"
          variant="outline"
          size="sm"
          onClick={() => {
            setExportsOpen(true)
            setArchiveOpen(true)
            focusFirst()
          }}
        >
          Restore alerts
        </Button>
      )}
    </div>
  )
}

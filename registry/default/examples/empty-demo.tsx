"use client"

import * as React from "react"
import { Folder, Upload } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"

export default function EmptyDemo() {
  const choose = React.useRef<HTMLButtonElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const [name, setName] = React.useState("")

  return (
    <Empty className="w-full max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Folder aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle role="status">{name || "No files selected"}</EmptyTitle>
        <EmptyDescription>
          Choose a file to preview its name. Your file stays on this device.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <input
          ref={input}
          type="file"
          hidden
          onChange={(event) => setName(event.currentTarget.files?.[0]?.name ?? "")}
        />
        <div className="flex flex-wrap justify-center gap-2">
          <Button ref={choose} size="sm" onClick={() => input.current?.click()}>
            <Upload aria-hidden="true" />
            Choose file
          </Button>
          <Button
            size="sm"
            variant="outline"
            hidden={!name}
            onClick={() => {
              if (input.current) input.current.value = ""
              setName("")
              choose.current?.focus()
            }}
          >
            Clear
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  )
}

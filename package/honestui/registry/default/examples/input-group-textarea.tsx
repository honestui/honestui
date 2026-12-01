"use client"

import * as React from "react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"

const limit = 180

export default function InputGroupTextareaExample() {
  const id = React.useId()
  const [reply, setReply] = React.useState("")
  const [status, setStatus] = React.useState("")

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor={id}>Reply</Label>
      <InputGroup>
        <InputGroupAddon align="block-start" className="border-b">
          <InputGroupText>To Riya Patel</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea
          id={id}
          rows={3}
          maxLength={limit}
          placeholder="Thanks for your order…"
          value={reply}
          onChange={(event) => setReply(event.target.value)}
        />
        <InputGroupAddon
          align="block-end"
          className="justify-between border-t"
        >
          <InputGroupText>
            {limit - reply.length} characters left
          </InputGroupText>
          <InputGroupButton
            variant="default"
            disabled={!reply}
            onClick={() => {
              setReply("")
              setStatus("Reply sent.")
            }}
          >
            Send
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </div>
  )
}

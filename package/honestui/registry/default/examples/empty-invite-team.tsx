"use client"

import * as React from "react"

import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"
import { Form } from "@/registry/default/ui/form"
import { Input } from "@/registry/default/ui/input"

export default function EmptyInviteTeam() {
  const [status, setStatus] = React.useState("")

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <Avatar className="size-12">
            <AvatarFallback>SR</AvatarFallback>
          </Avatar>
        </EmptyMedia>
        <EmptyTitle>You are the only one here</EmptyTitle>
        <EmptyDescription>
          Invite a teammate to share projects and leave comments.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="@container/invite">
        <Form
          className="flex w-full flex-col gap-2 @[17rem]/invite:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            const email = new FormData(event.currentTarget).get("email")
            setStatus(`Invitation sent to ${email}.`)
          }}
        >
          <Input
            name="email"
            type="email"
            required
            aria-label="Teammate's email"
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Button type="submit" className="@max-[17rem]/invite:w-full">Invite</Button>
        </Form>
        <p className="min-h-5 text-muted-foreground" role="status">
          {status}
        </p>
      </EmptyContent>
    </Empty>
  )
}

"use client"

import * as React from "react"
import { MessageSquare as MessageSquareIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"
import { Textarea } from "@/registry/default/ui/textarea"

export default function EmptyCompact() {
  const [editing, setEditing] = React.useState(false)
  const [comment, setComment] = React.useState("")
  const add = React.useRef<HTMLButtonElement>(null)
  const editor = React.useRef<HTMLTextAreaElement>(null)
  const remove = React.useRef<HTMLButtonElement>(null)

  function finish(message = "") {
    setComment(message)
    setEditing(false)
    requestAnimationFrame(() => (message ? remove : add).current?.focus())
  }

  return (
    <div className="w-full max-w-xs rounded-[var(--hui-radius-3)] border-[0.5px] bg-background">
      <p className="border-b-[0.5px] px-4 py-3 text-sm font-medium">Comments</p>
      <Empty size="sm" className="border-0" hidden={editing || !!comment}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessageSquareIcon aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>No comments yet</EmptyTitle>
          <EmptyDescription>Start a conversation about this document.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            ref={add}
            size="sm"
            variant="secondary"
            onClick={() => {
              setEditing(true)
              requestAnimationFrame(() => editor.current?.focus())
            }}
          >
            Add a comment
          </Button>
        </EmptyContent>
      </Empty>
      <form
        hidden={!editing}
        className="grid gap-3 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          finish(comment.trim())
        }}
      >
        <Textarea
          ref={editor}
          aria-label="Comment"
          rows={3}
          placeholder="Write a comment…"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" size="sm" variant="ghost" onClick={() => finish()}>Cancel</Button>
          <Button type="submit" size="sm" disabled={!comment.trim()}>Post comment</Button>
        </div>
      </form>
      <div hidden={editing || !comment} className="grid gap-2 p-4">
        <p role="status" className="text-sm whitespace-pre-wrap [overflow-wrap:anywhere]">{comment}</p>
        <Button ref={remove} size="sm" variant="ghost" className="justify-self-end" onClick={() => finish()}>
          Remove comment
        </Button>
      </div>
    </div>
  )
}

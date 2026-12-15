"use client"

import * as React from "react"

import {
  ChangeReview,
  type ChangeReviewFieldNode,
} from "@/registry/default/product/change-review/change-review"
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

const saved = { name: "Northwind Labs", billingEmail: "accounts@northwind.example", seats: 12 }
const draft = { name: "Northwind Labs", billingEmail: "billing@northwind.example", seats: 20 }

const fields: ChangeReviewFieldNode[] = [
  { key: "name", label: "Workspace name" },
  { key: "billingEmail", label: "Billing email" },
  { key: "seats", label: "Seats" },
]

/** There is no server behind this preview; nothing is saved. */
export default function ChangeReviewConfirm() {
  const [isSaved, setIsSaved] = React.useState(false)

  return (
    <div className="flex flex-col items-center gap-[var(--hui-space-3)]">
      <Dialog>
        <DialogTrigger
          render={<Button variant="secondary" />}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) {
              event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
            }
          }}
        >
          Review changes
        </DialogTrigger>
        <DialogPopup className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Save workspace settings?</DialogTitle>
            <DialogDescription>These changes apply to everyone in Northwind Labs.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ChangeReview
              aria-label="Changes to workspace settings"
              before={saved}
              after={draft}
              fields={fields}
            />
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Keep editing</DialogClose>
            <DialogClose render={<Button />} onClick={() => setIsSaved(true)}>
              Save changes
            </DialogClose>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
      <p
        role="status"
        className="m-0 min-h-[var(--hui-space-6)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
      >
        {isSaved ? "Workspace settings saved." : null}
      </p>
    </div>
  )
}

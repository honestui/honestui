"use client"

import * as React from "react"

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

const sections = [
  {
    title: "What we store",
    body: "Your name, your email address, and the files you upload. We keep them in the region your workspace was created in.",
  },
  {
    title: "Who can see it",
    body: "People in your workspace can see anything you share with them. Support staff can open a file only after you send them a link to it.",
  },
  {
    title: "How long we keep it",
    body: "Files stay until you delete them. Deleted files remain in the trash for 30 days, then they are removed from our servers and backups.",
  },
  {
    title: "How to export it",
    body: "Workspace owners can download everything as a single archive from the settings page. Large archives can take a few hours to prepare.",
  },
  {
    title: "How to delete it",
    body: "Deleting your account removes your profile right away. Files you shared stay with the workspace unless you delete them first.",
  },
  {
    title: "Changes to this policy",
    body: "We email workspace owners at least 14 days before a change takes effect, with a summary of what is different.",
  },
  {
    title: "Where backups live",
    body: "Backups stay in the same region as your workspace and are encrypted. Only the infrastructure team can restore one.",
  },
  {
    title: "Questions",
    body: "Write to the privacy team from the help menu. Someone replies within two working days.",
  },
]

export default function DialogScrolling() {
  const titleRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>
        Review data policy
      </DialogTrigger>
      <DialogPopup initialFocus={titleRef}>
        <DialogHeader>
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
            Data policy
          </DialogTitle>
          <DialogDescription>Updated March 4, 2026</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <dl className="grid gap-5 text-sm">
            {sections.map((section) => (
              <div key={section.title} className="grid gap-1">
                <dt className="font-medium">{section.title}</dt>
                <dd className="text-muted-foreground">{section.body}</dd>
              </div>
            ))}
          </dl>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Not now</DialogClose>
          <DialogClose render={<Button />}>Accept</DialogClose>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  )
}

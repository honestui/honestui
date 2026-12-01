"use client"

import { useState } from "react"

import { Button } from "@/registry/default/ui/button"
import { Field, FieldLabel } from "@/registry/default/ui/field"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"
import { toastManager, type ToastPosition } from "@/registry/default/ui/toast"

const positions: { label: string; value: ToastPosition }[] = [
  { label: "Top left", value: "top-left" },
  { label: "Top center", value: "top-center" },
  { label: "Top right", value: "top-right" },
  { label: "Bottom left", value: "bottom-left" },
  { label: "Bottom center", value: "bottom-center" },
  { label: "Bottom right", value: "bottom-right" },
]

const toasts = [
  {
    name: "Success",
    type: "success",
    title: "Album published",
    description: "12 photos are live in your album.",
  },
  {
    name: "Error",
    type: "error",
    title: "Upload failed",
    description: "The file is larger than 10 MB. Choose a smaller file.",
  },
  {
    name: "Warning",
    type: "warning",
    title: "Storage nearly full",
    description: "2 GB remains in this workspace.",
  },
  {
    name: "Info",
    type: "info",
    title: "New album shared",
    description: "Nora shared Lisbon 2026 with you.",
  },
  {
    name: "Action",
    type: "action",
    title: "Review your sign-in",
    description: "A new device signed in to this account.",
  },
]

export default function GooeyToastDemo() {
  const [position, setPosition] = useState<ToastPosition>("top-right")

  return (
    <div className="grid gap-6">
      <Field className="w-44">
        <FieldLabel>Position</FieldLabel>
        <Select
          items={positions}
          value={position}
          onValueChange={(value) => setPosition(value as ToastPosition)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {positions.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      </Field>
      <div className="flex flex-wrap gap-2">
        {toasts.map(({ name, ...toast }) => (
          <Button
            key={name}
            variant="secondary"
            onClick={() =>
              toastManager.add({ ...toast, variant: "gooey", position })
            }
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  )
}

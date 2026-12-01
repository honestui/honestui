"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function ToastDemo() {
  return (
    <Button
      variant="secondary"
      onClick={() => {
        toastManager.add({
          title: "Meeting scheduled",
          description: "Monday, January 3 at 6:00 PM",
        })
      }}
    >
      Schedule meeting
    </Button>
  )
}

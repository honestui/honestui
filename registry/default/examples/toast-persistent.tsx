"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function ToastPersistent() {
  return (
    <Button
      variant="secondary"
      onClick={() => {
        toastManager.add({
          title: "Backup failed",
          description: "The last backup did not finish. We retry in 10 minutes.",
          type: "error",
          timeout: 0,
          priority: "high",
        })
      }}
    >
      Show backup error
    </Button>
  )
}

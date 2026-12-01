"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function ToastWithAction() {
  return (
    <Button
      variant="secondary"
      onClick={() => {
        const id = toastManager.add({
          title: "Invoice archived",
          description: "INV-1042 moved to the archive.",
          timeout: 10000,
          actionProps: {
            children: "Undo",
            onClick: () => {
              toastManager.close(id)
              toastManager.add({
                title: "Invoice restored",
                description: "INV-1042 is back in your list.",
                type: "success",
              })
            },
          },
        })
      }}
    >
      Archive invoice
    </Button>
  )
}

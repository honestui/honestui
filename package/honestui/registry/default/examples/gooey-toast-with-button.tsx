"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function GooeyToastWithButton() {
  return (
    <Button
      variant="secondary"
      onClick={() => {
        const id = toastManager.add({
          variant: "gooey",
          type: "action",
          title: "Photo deleted",
          description: "Moved to the trash for 30 days.",
          button: {
            title: "Undo",
            onClick: () => {
              toastManager.close(id)
              toastManager.add({
                variant: "gooey",
                type: "success",
                title: "Photo restored",
                description: "It is back in your album.",
              })
            },
          },
        })
      }}
    >
      Delete photo
    </Button>
  )
}

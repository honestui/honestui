"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function ToastLoading() {
  function upload() {
    const id = toastManager.add({
      title: "Uploading report.pdf",
      description: "0 of 2 parts sent",
      type: "loading",
    })

    setTimeout(() => {
      toastManager.update(id, { description: "1 of 2 parts sent" })
    }, 1200)

    setTimeout(() => {
      toastManager.update(id, {
        title: "Upload complete",
        description: "report.pdf is ready to share.",
        type: "success",
      })
    }, 2400)
  }

  return (
    <Button variant="secondary" onClick={upload}>
      Upload report
    </Button>
  )
}

"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function GooeyToastPromise() {
  const handlePromise = () => {
    const upload = new Promise<{ files: number }>((resolve) => {
      setTimeout(() => resolve({ files: 12 }), 2000)
    })

    toastManager.promise(upload, {
      variant: "gooey",
      loading: { title: "Uploading photos" },
      success: (data) => ({
        title: "Album published",
        description: `${data.files} photos are live in your album.`,
      }),
      error: {
        title: "Upload failed",
        description: "Check your connection, then try again.",
      },
    })
  }

  return (
    <Button variant="secondary" onClick={handlePromise}>
      Publish album
    </Button>
  )
}

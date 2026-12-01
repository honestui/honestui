import { useEffect } from "react"

import { ToastProvider, toastManager } from "@/registry/default/ui/toast"

import { fixture, Root } from "../fixture"

function Toasts() {
  useEffect(() => {
    // The provider subscribes to the manager after this effect runs.
    queueMicrotask(() => {
      toastManager.add({
        title: "Invoice archived",
        description: "INV-1042 moved to the archive.",
        timeout: 0,
        actionProps: { children: "Undo" },
      })
      toastManager.add({
        title: "Changes saved",
        description: "Your profile is up to date.",
        type: "success",
        timeout: 0,
      })
    })
  }, [])
  return null
}

export default fixture({
  name: "toast",
  element: "hui-toast",
  parts: {
    "[data-slot=toast-viewport] > div": "toast-root",
    "[data-slot=toast-viewport] > div > div": "toast-content",
    "[data-slot=toast-main] > div": "toast-header",
  },
  render: () => (
    <Root name="toast">
      <ToastProvider>
        <Toasts />
      </ToastProvider>
    </Root>
  ),
})

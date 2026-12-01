import { useEffect } from "react"
import { define, HTMLElementBase } from "../elements/core"
import type { toastManager, ToastPosition } from "../../registry/default/ui/toast"

type ToastManager = typeof toastManager
export type { ToastPosition }

let request: Promise<ToastManager> | undefined

function Ready({ resolve }: { resolve: () => void }) {
  useEffect(resolve, [resolve])
  return null
}

function loadManager() {
  return request ??= Promise.all([import("../../registry/default/ui/toast"), import("./runtime")])
    .then(([{ ToastProvider, toastManager }, { createElement, mountEmbed }]) =>
      new Promise<ToastManager>((resolve, reject) => {
        const host = document.createElement("div")
        host.dataset.huiToastPanel = ""
        document.body.append(host)
        const root = mountEmbed(host)
        // Report readiness after ToastProvider and its nested providers have subscribed.
        root.render(createElement(ToastProvider, {
          children: createElement(Ready, { resolve: () => queueMicrotask(() => resolve(toastManager)) }),
        }), error => {
          queueMicrotask(() => {
            root.unmount()
            host.remove()
          })
          reject(error)
        })
      }))
    .catch(error => {
      request = undefined
      throw error
    })
}

export class HuiToastPanel extends HTMLElementBase {
  manager?: ToastManager

  ready(): Promise<ToastManager> {
    return this.manager ? Promise.resolve(this.manager) : loadManager()
  }
}

define("hui-toast-panel", HuiToastPanel)

declare global {
  interface HTMLElementTagNameMap {
    "hui-toast-panel": HuiToastPanel
  }
}

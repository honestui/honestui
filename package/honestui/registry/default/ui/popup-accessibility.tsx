"use client"

import * as React from "react"
import { createPortal } from "react-dom"

const guard = "[data-base-ui-focus-guard]"
const controls = "button, input, select, textarea, a[href], [tabindex]"

// Base UI redirects Tab through these nodes. Keep its redirect handlers and
// WebKit's VoiceOver button role, but don't hide a keyboard stop from AT.
function exposeGuard(node: Element | null, direction: "Previous" | "Next") {
  if (!node?.matches(guard)) return
  node.removeAttribute("aria-hidden")
  if (
    node.getAttribute("role") === "button" &&
    !node.hasAttribute("aria-label")
  ) {
    node.setAttribute("aria-label", `${direction} focus target`)
  }
}

function exposeNeighbors(node: Element | null) {
  if (!node) return
  exposeGuard(node.previousElementSibling, "Previous")
  exposeGuard(node.nextElementSibling, "Next")
}

// Editable comboboxes leave focus in the input. Tab goes straight to the
// adjacent fields, so keep them accessible during Base UI's modal isolation.
// Observe only visible siblings on the path to this input, never the whole
// document, and leave author-hidden content and other dialogs alone.
function watchFields(portal: HTMLElement) {
  const doc = portal.ownerDocument
  const input = doc.activeElement
  if (!input?.matches("input")) return
  const observer = new MutationObserver((changes) => {
    if (doc.activeElement !== input || !input.matches("[aria-expanded=true]"))
      return
    const list = doc.getElementById(input.getAttribute("aria-controls") ?? "")
    if (!list || !portal.contains(list)) return
    for (const { target, oldValue } of changes) {
      if (
        oldValue === null &&
        target instanceof HTMLElement &&
        target.closest("[data-base-ui-inert]") &&
        target.getAttribute("aria-hidden") === "true"
      ) {
        target.removeAttribute("aria-hidden")
      }
    }
  })
  for (
    let node: Element = input;
    node.parentElement && node !== doc.body;
    node = node.parentElement
  ) {
    for (const sibling of node.parentElement.children) {
      if (
        sibling === node ||
        sibling.hasAttribute("aria-hidden") ||
        sibling.contains(portal)
      )
        continue
      if (sibling.matches(controls) || sibling.querySelector(controls)) {
        observer.observe(sibling, {
          attributeFilter: ["aria-hidden"],
          attributeOldValue: true,
        })
      }
    }
  }
  return observer
}

function connect(portal: HTMLElement, editable: boolean) {
  const doc = portal.ownerDocument
  const fields = editable ? watchFields(portal) : undefined
  // Portal children, outside guards and the WebKit role mount separately.
  function sync() {
    if (!portal.isConnected) return
    for (const node of portal.querySelectorAll(guard)) {
      exposeGuard(node, node.previousElementSibling ? "Next" : "Previous")
    }
    // Compare IDs directly. Consumers can supply IDs with selector syntax.
    for (const owner of doc.querySelectorAll("span[aria-owns]")) {
      if (portal.id && owner.getAttribute("aria-owns") === portal.id)
        exposeNeighbors(owner)
    }
    for (const trigger of doc.querySelectorAll(
      "[aria-expanded=true][aria-controls]"
    )) {
      const popup = doc.getElementById(
        trigger.getAttribute("aria-controls") ?? ""
      )
      if (popup && portal.contains(popup)) exposeNeighbors(trigger)
    }
  }
  const observer = new MutationObserver((changes) => {
    if (
      changes.some(
        (change) =>
          change.type === "attributes" ||
          Array.from(change.addedNodes).some(
            (node) =>
              node instanceof Element &&
              (node.matches(guard) || node.querySelector(guard))
          )
      )
    ) {
      sync()
    }
  })
  observer.observe(portal, {
    childList: true,
    subtree: true,
    attributeFilter: ["role", "data-open"],
  })
  const frame = requestAnimationFrame(sync)
  return () => {
    observer.disconnect()
    fields?.disconnect()
    cancelAnimationFrame(frame)
  }
}

export function usePopupAccessibility(editable = false) {
  const disconnect = React.useRef<(() => void) | undefined>(undefined)
  return React.useCallback(
    (node: HTMLDivElement | null) => {
      disconnect.current?.()
      disconnect.current = node ? connect(node, editable) : undefined
    },
    [editable]
  )
}

// Base UI renders outside guards and an aria-owns marker at the portal's
// React location. Place those siblings next to the parent menu, keeping its
// accessible children limited to menu items, groups and separators.
const MenuHost = React.createContext<HTMLSpanElement | null | undefined>(
  undefined
)

export function MenuPortalScope({ children }: { children: React.ReactNode }) {
  const [host, setHost] = React.useState<HTMLSpanElement | null>(null)
  return (
    <MenuHost.Provider value={host}>
      {children}
      <span ref={setHost} style={{ display: "contents" }} />
    </MenuHost.Provider>
  )
}

export function MenuPortalOutlet({ children }: { children: React.ReactNode }) {
  const host = React.useContext(MenuHost)
  if (host === undefined) return <>{children}</>
  return host && createPortal(children, host)
}

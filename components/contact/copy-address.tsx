"use client"

import { useEffect, useState } from "react"

import styles from "@/components/contact/contact.module.css"

export function CopyAddress({ address }: { address: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timeout = window.setTimeout(() => setStatus("idle"), 2400)
    return () => window.clearTimeout(timeout)
  }, [status])

  return (
    <>
      <button
        className={styles.copy}
        onClick={() => {
          // Clipboard access can be denied; the address above can still be selected.
          navigator.clipboard.writeText(address).then(
            () => setStatus("copied"),
            () => setStatus("failed"),
          )
        }}
        type="button"
      >
        {status === "copied" ? "Copied" : status === "failed" ? "Could not copy" : "Copy address"}
      </button>
      <span className="sr-only" role="status">
        {status === "copied" ? "Email address copied" : status === "failed" ? "Could not copy the email address" : ""}
      </span>
    </>
  )
}

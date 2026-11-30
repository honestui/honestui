"use client"

import { Check, Copy } from "honestui/icons"

import { useEffect, useState } from "react"

import styles from "@/components/landing/landing.module.css"

const COPIED_FEEDBACK_MS = 2000

/** One command and a copy button. `sea` is the version that sits on the wave. */
export function InstallCommand({
  command = "npx honestui@latest init",
  sea = false,
}: {
  command?: string
  sea?: boolean
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      // Clipboard access can be denied; the command stays selectable as text.
    }
  }

  return (
    <div className={styles.command} data-sea={sea || undefined}>
      <code>{command}</code>
      <button aria-label={`Copy ${command}`} onClick={copy} type="button">
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </div>
  )
}

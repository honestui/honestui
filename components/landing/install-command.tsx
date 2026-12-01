"use client"

import { Check, Copy } from "honestui/icons"

import { useEffect, useRef, useState } from "react"

import styles from "@/components/landing/landing.module.css"

const COPIED_FEEDBACK_MS = 2000

/** The part every command shares, so the part that differs can stand out. */
const SHARED = /^(?:npx \S+|curl) /

/**
 * One command, as a switch: the copy button is its thumb, and copying flips it.
 * `sea` is the version that sits on the wave.
 */
export function InstallCommand({
  command = "npx honestui@latest init",
  sea = false,
}: {
  command?: string
  sea?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const shared = command.match(SHARED)?.[0] ?? ""

  useEffect(() => {
    if (!copied) return
    const timeout = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
    return () => window.clearTimeout(timeout)
  }, [copied])

  const copy = async () => {
    const selection = window.getSelection()
    // Someone selecting part of the command wants that part.
    if (selection && !selection.isCollapsed && ref.current && selection.containsNode(ref.current, true)) return
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      // Clipboard access can be denied; select the command to copy by hand.
      if (ref.current) selection?.selectAllChildren(ref.current)
    }
  }

  // A click anywhere copies. The button is how the keyboard gets there.
  return (
    <div className={styles.command} data-copied={copied || undefined} data-sea={sea || undefined} onClick={copy}>
      <code ref={ref}>
        {shared ? <span>{shared}</span> : null}
        <b key={command}>{command.slice(shared.length)}</b>
      </code>
      <span aria-hidden="true" className={styles.commandDone}>
        Copied
      </span>
      <span className={styles.commandRail}>
        <button aria-label={`Copy ${command}`} type="button">
          <Copy aria-hidden="true" />
          <Check aria-hidden="true" />
        </button>
      </span>
      <span className="sr-only" role="status">
        {copied ? "Copied" : ""}
      </span>
    </div>
  )
}

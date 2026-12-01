"use client"

import { WORDMARK_PATH, WORDMARK_VIEW_BOX } from "@/components/brand-mark"
import styles from "@/components/landing/landing.module.css"

/** The name in the wave's dots. They fill into ink under the pointer. */
export function FooterMark() {
  return (
    <div
      aria-hidden="true"
      className={styles.footerMark}
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty("--x", `${event.clientX - box.x}px`)
        event.currentTarget.style.setProperty("--y", `${event.clientY - box.y}px`)
      }}
    >
      <svg fill="currentColor" viewBox={WORDMARK_VIEW_BOX}>
        <path d={WORDMARK_PATH} />
      </svg>
      <svg fill="currentColor" viewBox={WORDMARK_VIEW_BOX}>
        <path d={WORDMARK_PATH} />
      </svg>
    </div>
  )
}

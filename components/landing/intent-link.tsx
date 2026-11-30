"use client"

import Link from "next/link"
import { useState, type ComponentProps } from "react"

/**
 * A link that prefetches once someone points at it or focuses it. The docs and
 * examples carry over a megabyte of code, too much to fetch just for being in view.
 */
export function IntentLink({ onFocus, onPointerEnter, ...props }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false)

  return (
    <Link
      {...props}
      onFocus={(event) => {
        setIntent(true)
        onFocus?.(event)
      }}
      onPointerEnter={(event) => {
        setIntent(true)
        onPointerEnter?.(event)
      }}
      prefetch={intent ? null : false}
    />
  )
}

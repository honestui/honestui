import * as React from "react"

import { cn } from "../../lib/utils.js"

const sizes = {
  sm: "size-3.5",
  default: "size-4",
  lg: "size-5",
} as const

type SpinnerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Announced to assistive technology. Ignored when `decorative`. */
  label?: string
  /**
   * Hides the spinner from assistive technology. Use it when nearby text
   * already says what is loading, such as a button that reads "Saving…".
   */
  decorative?: boolean
  size?: keyof typeof sizes | number
}

function Spinner({
  className,
  label = "Loading",
  decorative = false,
  size = "default",
  style,
  ...props
}: SpinnerProps) {
  const numeric = typeof size === "number"

  return (
    <span
      data-slot="spinner"
      role={decorative ? undefined : "status"}
      aria-hidden={decorative ? true : undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center text-current",
        !numeric && sizes[size],
        className
      )}
      style={numeric ? { width: size, height: size, ...style } : style}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-full motion-safe:animate-spin motion-reduce:animate-[pulse_2s_ease-in-out_infinite] forced-colors:text-[CanvasText]"
      >
        <circle cx="12" cy="12" r="9" opacity="0.18" />
        <path d="M12 3a9 9 0 0 1 9 9" />
      </svg>
      {!decorative && <span className="sr-only">{label}</span>}
    </span>
  )
}

export { Spinner }

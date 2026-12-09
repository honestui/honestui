"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

import "./marketing.css"

type Billing = "monthly" | "yearly"

interface BillingToggleProps extends Omit<React.ComponentProps<"fieldset">, "onChange"> {
  value: Billing
  onValueChange: (value: Billing) => void
  /** A short note beside the yearly option, such as "Save 20%". */
  yearlyNote?: string
}

const OPTIONS: { value: Billing; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
]

/** Two native radios drawn as one switch, so the keyboard works as expected. */
function BillingToggle({
  value,
  onValueChange,
  yearlyNote,
  className,
  ...props
}: BillingToggleProps) {
  const name = React.useId()

  return (
    <fieldset
      data-slot="billing-toggle"
      className={cn(
        "m-0 inline-grid min-w-0 grid-cols-2 rounded-(--mkt-radius-frame) border-0 bg-(--mkt-wash) p-[3px]",
        className
      )}
      {...props}
    >
      <legend className="sr-only">Billing period</legend>
      {OPTIONS.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-(--mkt-radius-control) px-4 text-[0.875rem] leading-5 tracking-[-0.004em] whitespace-nowrap text-(--mkt-ink-soft) transition-[color,background-color,box-shadow] duration-200 ease-(--mkt-ease) [font-weight:500] hover:text-(--mkt-ink) has-checked:bg-(--mkt-frame) has-checked:text-(--mkt-ink) has-checked:shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_1px_2px_rgb(0_0_0/0.06)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--mkt-accent) motion-reduce:transition-none pointer-coarse:min-h-11"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onValueChange(option.value)}
            className="absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
          />
          {option.label}
          {option.value === "yearly" && yearlyNote && (
            <span className="text-(--mkt-accent-ink)">{yearlyNote}</span>
          )}
        </label>
      ))}
    </fieldset>
  )
}

export { BillingToggle }
export type { Billing, BillingToggleProps }

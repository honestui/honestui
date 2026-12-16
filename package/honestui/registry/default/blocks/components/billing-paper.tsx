import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"

/** A folded statement, used for live estimates and settled invoices. */
export function BillingPaper({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative rounded-[10px] rounded-tr-none bg-[var(--sheet)] shadow-[0_1px_2px_#101a3012,0_12px_24px_-18px_#14223b4a,inset_0_0_0_1px_var(--line)]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-px -right-px size-[24px] bg-[var(--stage)] [clip-path:polygon(0_0,100%_0,100%_100%)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 size-[23px] rounded-bl-[5px] bg-gradient-to-bl from-[var(--stage)] to-[var(--fold)] [clip-path:polygon(0_0,0_100%,100%_100%)]"
      />
      {children}
    </div>
  )
}

export function BillingPaperHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-dashed border-[var(--rule)] pe-3 pb-4">
      <span className="inline-flex items-center gap-1.5 text-lg font-semibold tracking-[-0.035em]">
        <RectoMark className="size-5 text-[var(--hui-color-background-accent-emphasis)]" />
        Recto
      </span>
      {children}
    </div>
  )
}

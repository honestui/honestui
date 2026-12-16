import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"

const artwork = "/marketing/folds.webp"

export const ACCESS_TITLE =
  "m-0 text-[clamp(1.8rem,2.55vw,2.25rem)] leading-[1.12] font-semibold tracking-tight text-balance outline-none"

/** The product, account switch and private preview travel together across the access flows. */
export function AccessLayout({
  titleId,
  product = "Recto",
  action,
  footer,
  preview,
  previewLabel,
  style,
  className,
  children,
}: {
  titleId: string
  product?: string
  action?: ReactNode
  footer?: ReactNode
  preview?: ReactNode
  previewLabel: string
  style?: CSSProperties
  className?: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={titleId}
      style={style}
      className={cn(
        "grid min-h-svh w-full grid-cols-[minmax(0,1fr)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] [--hui-density-control-height:42px] [overflow-wrap:anywhere]",
        "[--caution:#a54d05] [--problem:#ac2430] [--good:#08744a] [--rule:#192c501a] [--wash:#f3f5f8] [--glimpse:white] [--band:#f2f6ff] [--accent:#1b54d9] [--card-flat:0_0_0_1px_#192b4d14,0_2px_5px_#192b4d0a]",
        "dark:[--caution:#ffc078] dark:[--problem:#ff9a9c] dark:[--good:#83e7bd] dark:[--rule:#ffffff1f] dark:[--wash:#212228] dark:[--glimpse:#191b22] dark:[--band:#222c45] dark:[--accent:#a1beff] dark:[--card-flat:0_0_0_1px_#ffffff1a]",
        preview && "lg:grid-cols-[minmax(30rem,46%)_minmax(0,1fr)]",
        className
      )}
    >
      <div className="flex min-w-0 flex-col px-5 py-6 sm:px-10 sm:py-8 xl:px-12">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="flex items-center gap-1.5">
            <RectoMark className="size-6 text-[var(--hui-color-background-accent-emphasis)]" />
            <span className="text-[21px] leading-none font-semibold tracking-tight">{product}</span>
          </span>
          {action}
        </header>
        <div className="mx-auto flex w-full max-w-[24rem] flex-1 flex-col justify-center pt-12 pb-10 sm:pb-16 max-sm:justify-start">
          {children}
        </div>
        {footer}
      </div>
      {preview && (
        <aside
          aria-label={previewLabel}
          className="relative isolate m-3 hidden min-w-0 items-center justify-center overflow-hidden rounded-[24px] bg-[#7395ed] px-[7%] py-16 lg:flex"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-cover bg-[42%_center] dark:brightness-[.6]"
            style={{ backgroundImage: `url("${artwork}")` }}
          />
          {preview}
        </aside>
      )}
    </section>
  )
}

/** Subtle translucent edges sit behind the top sheet, never over its controls. */
export function PaperStack({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative isolate min-w-0 w-full max-w-[29rem]", className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 -rotate-[6deg] rounded-[22px] border border-white/45 bg-white/25 shadow-xl backdrop-blur-lg"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 rotate-[4deg] rounded-[22px] border border-white/45 bg-white/50 shadow-xl backdrop-blur-xl dark:bg-white/20"
      />
      <div className="overflow-hidden rounded-[20px] bg-[var(--glimpse)] shadow-[0_1px_4px_#02103526,0_20px_52px_-12px_#00165247] ring-1 ring-black/5 dark:ring-white/10">
        {children}
      </div>
    </div>
  )
}

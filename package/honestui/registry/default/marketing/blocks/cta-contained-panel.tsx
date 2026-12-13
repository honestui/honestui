"use client"

import * as React from "react"
import { FileText as FileTextIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  SceneStatus,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"

interface CtaContainedPanelProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** The primary action's label once a document is on the panel. */
  readyLabel?: string
  /** The reviewers the dropped document would go to, in order. */
  reviewers?: CastMember[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

const DEFAULT_REVIEWERS: CastMember[] = ["ines", "tomas", "priya"]

/**
 * One contrasting panel with a place to put the document. Drop a file, or
 * choose one, and the panel shows who it would go to. Nothing is uploaded:
 * only the file's name is read.
 */
export function CtaContainedPanel({
  title = "Try it on the document you are waiting on.",
  description = "Reviewers are free, and so are your first ten documents.",
  actions = DEFAULT_ACTIONS,
  readyLabel = "Send for approval",
  reviewers = DEFAULT_REVIEWERS,
  id,
  className,
}: CtaContainedPanelProps) {
  const titleId = React.useId()
  const inputId = React.useId()
  const [file, setFile] = React.useState<string | null>(null)
  const [over, setOver] = React.useState(false)
  // How many reviewers have been asked so far, for the short reveal.
  const [asked, setAsked] = React.useState(0)
  // Counts drops, so the same file dropped again replays the chain.
  const [drops, setDrops] = React.useState(0)

  React.useEffect(() => {
    if (!file) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timers = reviewers.map((_, index) =>
      window.setTimeout(() => setAsked(index + 1), reduce ? 0 : 450 + index * 420)
    )
    return () => timers.forEach(window.clearTimeout)
  }, [file, drops, reviewers])

  const take = (list: FileList | null | undefined) => {
    const name = list?.[0]?.name
    if (!name) return
    setAsked(0)
    setDrops((count) => count + 1)
    setFile(name)
  }

  const shown: MarketingAction[] = file
    ? actions.map((action, index) => (index === 0 ? { ...action, label: readyLabel } : action))
    : actions

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div
          data-theme="dark"
          data-mkt-surface="inverse"
          className="grid grid-cols-1 gap-10 rounded-(--mkt-radius-panel) bg-(--mkt-inverse) p-7 text-(--mkt-ink) sm:p-11 lg:grid-cols-12 lg:items-center lg:gap-14 lg:p-14"
        >
          <div className="lg:col-span-6">
            <MarketingHeading id={titleId} className="max-w-[14em]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-6 max-w-[30rem] [text-wrap:pretty]">{description}</p>}
            <ActionGroup actions={shown} className="mt-9" />
          </div>

          <div className="lg:col-span-6">
            <label
              htmlFor={inputId}
              onDragEnter={(event) => {
                event.preventDefault()
                setOver(true)
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                  setOver(false)
              }}
              onDrop={(event) => {
                event.preventDefault()
                setOver(false)
                take(event.dataTransfer?.files)
              }}
              className={cn(
                "group/drop relative flex min-h-[26rem] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-(--mkt-radius-frame) border border-solid p-6 outline-none has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-2 sm:p-8",
                "bg-(--mkt-wash) motion-safe:transition-[background-color,border-color] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                over
                  ? "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                  : "border-(--mkt-line-strong) hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_4%)]"
              )}
            >
              <input
                id={inputId}
                type="file"
                className="sr-only"
                onChange={(event) => take(event.currentTarget.files)}
              />

              {/* The page: blank and waiting, or carrying the file's name. */}
              <div
                aria-hidden="true"
                className={cn(
                  "w-full max-w-[25rem] rounded-(--mkt-radius-frame) bg-(--mkt-frame) p-5 shadow-(--mkt-frame-shadow)",
                  "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                  over && "motion-safe:-translate-y-1.5 motion-safe:rotate-[-1.5deg]",
                  !file && "motion-safe:group-hover/drop:-translate-y-1"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-(--mkt-radius-control) bg-(--mkt-wash)">
                    <FileTextIcon className="size-4.5 text-(--mkt-ink-soft)" strokeWidth={1.5} />
                  </span>
                  {file ? (
                    <span className="min-w-0 text-[0.9375rem] leading-6 tracking-[-0.008em]">
                      <span className="block truncate [font-weight:500]">{file}</span>
                      <span className="block text-[0.8125rem] leading-5 tracking-normal text-(--mkt-ink-soft)">
                        Version 1 · locked for review
                      </span>
                    </span>
                  ) : (
                    <span className="flex flex-1 flex-col gap-1.5">
                      <span className="h-2.5 w-2/3 rounded-full bg-(--mkt-line-strong)" />
                      <span className="h-2.5 w-1/3 rounded-full bg-(--mkt-line)" />
                    </span>
                  )}
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  {[100, 92, 96, 70].map((width, index) => (
                    <span
                      key={index}
                      className="h-2 rounded-full bg-(--mkt-line)"
                      style={{ width: `${width}%` }}
                    />
                  ))}
                </div>

                {/* The chain is there from the start, waiting for a page to carry. */}
                <ol className="m-0 mt-5 flex list-none flex-col gap-3 border-t border-(--mkt-line) p-0 pt-4">
                  {reviewers.map((who, index) => {
                    const lit = Boolean(file) && index < asked
                    return (
                      <li
                        key={who}
                        className={cn(
                          "flex items-center gap-3 text-[0.9375rem] leading-6 tracking-[-0.008em] motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                          lit ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                        )}
                      >
                        {/* Waiting reviewers are dashed placeholders; they fill in once asked. */}
                        <SceneAvatar
                          who={who}
                          className={cn(
                            "size-8 text-[0.6875rem]",
                            !lit &&
                              "bg-transparent! text-(--mkt-ink-soft)! [outline:1px_dashed_var(--mkt-line-strong)] -outline-offset-1"
                          )}
                        />
                        <span className="min-w-0 flex-1 truncate">
                          {CAST[who].name.split(" ")[0]}
                          <span className="text-(--mkt-ink-soft)"> · {CAST[who].team}</span>
                        </span>
                        {lit && (
                          <SceneStatus
                            status="waiting"
                            label="Asked"
                            className="mkt-swap text-[0.875rem] [&_svg]:size-4"
                          />
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>

              <p className="m-0 mt-7 flex items-center gap-2 text-[0.9375rem] leading-6 text-(--mkt-ink-soft)">
                {file ? (
                  <>
                    <span className="text-(--mkt-ink)">
                      {asked < reviewers.length
                        ? "Asking reviewers"
                        : `${reviewers.length} reviewers asked`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="underline decoration-(--mkt-line-strong) underline-offset-4 group-hover/drop:decoration-(--mkt-ink-soft)">
                      Choose another
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      <span className="text-(--mkt-ink)">Drop a document</span> or choose one
                    </span>
                  </>
                )}
              </p>
              <span aria-live="polite" className="sr-only">
                {file
                  ? `${file} ready. It would go to ${reviewers.map((who) => CAST[who].name).join(", ")}.`
                  : ""}
              </span>
            </label>
            <p className="mkt-meta mt-3.5 text-center">
              Stays on your device. Only the name is read.
            </p>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaContainedPanelProps }

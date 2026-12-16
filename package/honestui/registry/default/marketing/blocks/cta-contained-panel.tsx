"use client"

import * as React from "react"
import { Check, FileUp, Lock, X } from "honestui/icons"

import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { Button } from "@/registry/default/ui/button"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction, MarketingImage } from "@/registry/default/marketing/foundation/types"
import { CAST, SceneAvatar, type CastMember } from "@/registry/default/marketing/scenes/parts"

interface CtaContainedPanelProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** The primary action's label once a document is on the panel. */
  readyLabel?: string
  /** The reviewers the dropped document would go to, in order. */
  reviewers?: CastMember[]
  /** A dark landscape behind the call to action. Pass null for a solid surface. */
  backdrop?: MarketingImage | null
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
  title = "See who signs next.",
  description = "Try a sample or use your own file. Keep up to ten documents active for free.",
  actions = DEFAULT_ACTIONS,
  readyLabel = "Start your review",
  backdrop = { src: "/marketing/highlands.webp", alt: "" },
  reviewers = DEFAULT_REVIEWERS,
  id,
  className,
}: CtaContainedPanelProps) {
  const titleId = React.useId()
  const inputId = React.useId()
  const [file, setFile] = React.useState<string | null>(null)
  const [over, setOver] = React.useState(false)
  const [together, setTogether] = React.useState(false)
  const [revision, setRevision] = React.useState(0)
  const pick = React.useRef<HTMLInputElement>(null)

  const preview = (name?: string) => {
    setFile(name ?? null)
    setRevision((value) => value + 1)
    if (pick.current) pick.current.value = ""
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
          className="relative isolate grid grid-cols-1 items-center gap-9 overflow-hidden rounded-[26px] bg-[#061d21] p-5 text-white sm:rounded-[32px] sm:p-12 lg:grid-cols-2 lg:gap-12 lg:px-16 lg:py-18 xl:px-20"
          onDragEnter={(event) => {
            event.preventDefault()
            setOver(true)
          }}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = "copy"
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setOver(false)
            const name = event.dataTransfer.files.item(0)?.name
            if (name) preview(name)
          }}
        >
          {backdrop && (
            <>
              <ThemedImage
                image={backdrop}
                className="-z-20 -top-[12%] h-[115%] object-[65%_center] lg:-top-[7%] lg:h-[122%] lg:object-right"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-b from-[#00171d]/70 via-[#00171d]/40 to-transparent lg:bg-linear-to-r lg:from-[#00171d]/55 lg:via-transparent"
              />
            </>
          )}
          <div className="min-w-0 pt-5 sm:pt-0">
            <MarketingHeading id={titleId} className="max-w-[11ch] text-balance text-white!" size="product">
              {title}
            </MarketingHeading>
            {description && (
              <p className="mkt-lead mt-5 max-w-[24rem] text-pretty text-white/95!">{description}</p>
            )}
            <ActionGroup actions={shown} className="mt-8 [&_a]:rounded-full [&_a]:text-[0.9375rem]" />
          </div>

          <div className="mx-auto w-full max-w-[24rem] min-w-0 lg:me-0">
            <div
              data-theme="light"
              className={cn(
                "relative rounded-[22px] bg-[#fbfcfa] p-3.5 text-[#142328] ring-[5px] shadow-[0_24px_48px_-12px_#00101596] motion-safe:transition-[scale,box-shadow] sm:rounded-[26px] sm:p-5",
                over ? "scale-[1.025] ring-[#88f1c7]/80" : "ring-white/20"
              )}
            >
              <div
                className={cn(
                  "relative rounded-[15px] border border-dashed p-3",
                  file || over ? "border-[#4b9586] bg-[#e7f6ee]" : "border-[#a4b7b4] bg-[#f1f5f3]"
                )}
              >
                <label
                  htmlFor={inputId}
                  className="group/drop flex min-h-24 cursor-pointer flex-col items-center justify-center gap-3 rounded-[10px] text-center outline-offset-2 has-focus-visible:[outline:var(--hui-focus-ring)] sm:min-h-28"
                >
                  <input
                    id={inputId}
                    ref={pick}
                    type="file"
                    className="sr-only"
                    aria-label={file ? "Choose another document" : "Choose a document"}
                    onChange={(event) => {
                      const name = event.target.files?.[0]?.name
                      if (name) preview(name)
                    }}
                  />
                  {file ? (
                    <>
                      <DocMark kind={file.split(".").at(-1)?.slice(0, 4).toUpperCase() || "FILE"} />
                      <span className="max-w-full">
                        <span title={file} className="block truncate text-[0.9375rem] font-medium">
                          {file}
                        </span>
                        <span className="mt-1 block text-sm text-[#44605a] underline-offset-4 group-hover/drop:underline">
                          Choose another
                        </span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="relative grid h-11 w-18 place-items-center motion-safe:transition-transform motion-safe:group-hover/drop:-translate-y-1"
                      >
                        <DocMark kind="PDF" className="absolute start-2 -rotate-[17deg]" />
                        <DocMark kind="DOC" className="absolute end-2 rotate-[17deg]" />
                        <span className="relative grid size-9 place-items-center rounded-xl border border-[#c4d5d2] bg-white text-[#185348] shadow-sm">
                          <FileUp className="size-5" strokeWidth={1.75} />
                        </span>
                      </span>
                      <span className="text-[0.9375rem] text-pretty">
                        {over ? (
                          "Drop to preview"
                        ) : (
                          <>
                            Drop a document or{" "}
                            <span className="font-medium underline decoration-[#8daba5] underline-offset-4 group-hover/drop:decoration-current">
                              choose a file
                            </span>
                          </>
                        )}
                      </span>
                    </>
                  )}
                </label>
                {file && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 end-1 rounded-full"
                    aria-label="Remove document"
                    onClick={() => {
                      preview()
                      pick.current?.focus()
                    }}
                  >
                    <X aria-hidden="true" strokeWidth={1.75} />
                  </Button>
                )}
              </div>
              {reviewers.length > 0 && (
                <>
                  <div className="mt-4 flex min-h-10 flex-wrap items-center justify-between gap-x-2">
                    <p className="m-0 text-[0.9375rem] font-medium">Reviewers</p>
                    {reviewers.length > 1 && (
                      <button
                        type="button"
                        aria-pressed={together}
                        aria-label="Review all at once"
                        onClick={() => setTogether((v) => !v)}
                        className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg text-[0.8125rem] font-medium text-[#34534c] focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        All at once
                        <span
                          aria-hidden="true"
                          className={cn(
                            "inline-flex h-5 w-8 items-center rounded-full p-0.5",
                            together ? "bg-[#11725a]" : "bg-[#9caaa6]"
                          )}
                        >
                          <span
                            className={cn(
                              "size-4 rounded-full bg-white shadow-xs motion-safe:transition-transform",
                              together && "translate-x-3 rtl:-translate-x-3"
                            )}
                          />
                        </span>
                      </button>
                    )}
                  </div>
                  <ol key={revision} className="m-0 grid list-none gap-3 p-0 pt-2">
                    {reviewers.map((who, index) => (
                      <li
                        key={who}
                        className={cn("flex flex-wrap items-center gap-2.5", file && "mkt-swap")}
                        style={{ animationDelay: file && !together ? `${index * 110}ms` : undefined }}
                      >
                        <SceneAvatar who={who} className="size-8" />
                        <span className="min-w-0 flex-1 text-[0.9375rem] leading-tight font-medium">
                          {CAST[who].name}
                          <span className="ms-2 hidden text-sm font-normal text-[#5b6669] sm:inline">
                            {CAST[who].team}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full text-[0.8125rem] font-medium tabular-nums",
                            file ? "bg-[#dcf2e7] text-[#136448]" : "bg-[#e9edec] text-[#4c5a5a]"
                          )}
                        >
                          {together ? (
                            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
                          ) : (
                            index + 1
                          )}
                        </span>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              <div className="mt-4 flex min-h-11 items-center justify-center border-t border-[#dee5e3] pt-2 text-center">
                {file ? (
                  <p role="status" className="m-0 text-sm font-medium text-[#1c6755]">
                    <span className="sr-only">{file} selected. </span>
                    {reviewers.length
                      ? together
                        ? "Everyone reviews together"
                        : `${CAST[reviewers[0]].name.split(" ")[0]} reviews first`
                      : "Ready for review"}
                  </p>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      preview("Northwind MSA.pdf")
                      pick.current?.focus()
                    }}
                    className="rounded-xl text-sm text-[#13604d] hover:bg-[#edf4f1]"
                  >
                    Try a sample document
                  </Button>
                )}
              </div>
            </div>
            <p className="m-0 mt-5 flex items-center justify-center gap-1.5 text-center text-[0.875rem] leading-5 text-balance text-white [text-shadow:0_1px_3px_#001b1e]">
              <Lock aria-hidden="true" strokeWidth={1.75} className="size-3.5 shrink-0" />
              Only the file name is used. No uploads.
            </p>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaContainedPanelProps }

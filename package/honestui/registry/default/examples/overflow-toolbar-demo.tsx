"use client"

import * as React from "react"
import {
  Copy as CopyIcon,
  FileText,
  Download as DownloadIcon,
  MessageSquare as CommentsIcon,
  Printer as PrinterIcon,
  Redo as RedoIcon,
  Undo as UndoIcon,
} from "honestui/icons"

import {
  OverflowToolbar,
  OverflowToolbarGroup,
  OverflowToolbarItem,
  OverflowToolbarMore,
} from "@/registry/default/product/overflow-toolbar/overflow-toolbar"

const bodyText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"

const revisions = [
  "Invite the design team to try the new editor.",
  "Invite the design team to try the new editor. Collect feedback on the first draft.",
  "Invite ten teams to try the new editor. Review their feedback before opening access to everyone.",
]

export default function OverflowToolbarDemo() {
  const [areCommentsOpen, setAreCommentsOpen] = React.useState(false)
  const [revision, setRevision] = React.useState(revisions.length - 1)
  const [lastAction, setLastAction] = React.useState<string | null>(null)
  const [preview, setPreview] = React.useState(false)
  const current = revisions[revision]

  const move = (step: -1 | 1) => {
    const next = revision + step
    if (!revisions[next]) return
    setRevision(next)
    setLastAction(step === -1 ? "Undo" : "Redo")
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setLastAction("Demo link copied")
    } catch {
      setLastAction("Could not copy. Copy the address from your browser.")
    }
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([`Launch brief

${current}
`], { type: "text/plain" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `launch-brief-v${revision + 1}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setLastAction("Download")
  }

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-3)]">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <FileText className="size-4" aria-hidden="true" /> Launch brief
        <span className="ms-auto text-xs font-normal text-[var(--hui-color-foreground-base-secondary)]">Draft · v{revision + 1}</span>
      </div>
      <div className="flex min-w-0 items-stretch gap-[var(--hui-space-3)]">
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--hui-space-3)]">
          <OverflowToolbar
            aria-label="Document"
            onKeyDown={(event) => {
              if ((!event.metaKey && !event.ctrlKey) || event.key.toLowerCase() !== "z") return
              event.preventDefault()
              move(event.shiftKey ? 1 : -1)
            }}
          >
            <OverflowToolbarGroup label="History">
              <OverflowToolbarItem
                priority="always"
                iconOnly
                label="Undo"
                icon={<UndoIcon aria-hidden="true" />}
                disabled={revision === 0}
                shortcut="Mod Z"
                onSelect={() => move(-1)}
              />
              <OverflowToolbarItem
                priority={3}
                iconOnly
                label="Redo"
                icon={<RedoIcon aria-hidden="true" />}
                disabled={revision === revisions.length - 1}
                shortcut="Mod Shift Z"
                onSelect={() => move(1)}
              />
            </OverflowToolbarGroup>
            <OverflowToolbarGroup label="Export">
              <OverflowToolbarItem
                priority={2}
                label="Copy link"
                icon={<CopyIcon aria-hidden="true" />}
                onSelect={() => void copyLink()}
              />
              <OverflowToolbarItem
                priority={1}
                label="Download"
                icon={<DownloadIcon aria-hidden="true" />}
                onSelect={download}
              />
              <OverflowToolbarItem
                priority={1}
                label={preview ? "Back" : "Preview"}
                icon={<PrinterIcon aria-hidden="true" />}
                onSelect={() => {
                  setPreview(!preview)
                  setLastAction(preview ? "Back to draft" : "Print preview")
                }}
              />
            </OverflowToolbarGroup>
            <OverflowToolbarGroup label="Review">
              <OverflowToolbarItem
                label={areCommentsOpen ? "Hide comments" : "Show comments"}
                icon={<CommentsIcon aria-hidden="true" />}
                onSelect={() => {
                  setLastAction(areCommentsOpen ? "Hide comments" : "Show comments")
                  setAreCommentsOpen(!areCommentsOpen)
                }}
              />
            </OverflowToolbarGroup>
            <OverflowToolbarMore />
          </OverflowToolbar>
          <article
            data-slot="launch-brief"
            aria-label={preview ? "Print preview" : "Current draft"}
            className={`min-h-28 rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-4 [overflow-wrap:anywhere] ${preview ? "font-serif shadow-[var(--hui-shadow-feather)]" : ""}`}
          >
            <p className="m-0 mb-1 text-sm font-semibold">{preview ? "Launch brief" : "Early access"}</p>
            <p className="m-0 max-w-[62ch] text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
              {current}
            </p>
          </article>
        </div>
        {areCommentsOpen && (
          <section
            aria-label="Comments"
            className={`w-2/5 max-w-56 shrink-0 rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] p-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] ${bodyText}`}
          >
            <p className="m-0 mb-1 font-semibold">Maya Chen</p>
            <p className="m-0 text-[var(--hui-color-foreground-base-secondary)]">Could we include a rollout timeline?</p>
          </section>
        )}
      </div>
      <p
        role="status"
        className={`m-0 min-h-[var(--hui-line-height-small)] text-[var(--hui-color-foreground-base-primary)] ${bodyText}`}
      >
        {lastAction ? `Last action: ${lastAction}` : "Open comments to see which tools move into More."}
      </p>
    </div>
  )
}

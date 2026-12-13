"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon, TextWrap as TextWrapIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { SyntaxLine, useSyntax } from "@/registry/honest-ai/lib/prose-syntax-react"

export type CodeDiffLine = {
  text: string
  /** Defaults to "context". */
  kind?: "context" | "added" | "removed"
}

export type CodeViewLabels = {
  wrap?: string
  copy: string
  copied: string
  copyFailed: string
  added: (count: number) => string
  removed: (count: number) => string
}

export const defaultCodeViewLabels: CodeViewLabels = {
  wrap: "Wrap lines",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  added: (count) => `${count} added`,
  removed: (count) => `${count} removed`,
}

const COPIED_MILLISECONDS = 1500

// A half-strength tint marks the line, and a full-strength sign column carries
// the change, so the code stays the brightest thing on the line in both themes.
const lineTone: Record<NonNullable<CodeDiffLine["kind"]>, string> = {
  context: "",
  added: "bg-[color-mix(in_oklch,var(--hui-color-background-success-primary)_50%,transparent)]",
  removed: "bg-[color-mix(in_oklch,var(--hui-color-background-danger-primary)_50%,transparent)]",
}

const signTone: Record<NonNullable<CodeDiffLine["kind"]>, string> = {
  context: "",
  added: "bg-[var(--hui-color-background-success-primary)] text-[var(--hui-color-foreground-success-primary-hover)]",
  removed: "bg-[var(--hui-color-background-danger-primary)] text-[var(--hui-color-foreground-danger-primary)]",
}

const lineSign: Record<NonNullable<CodeDiffLine["kind"]>, string> = {
  context: " ",
  added: "+",
  removed: "−",
}

export type CodeViewProps = Omit<React.ComponentProps<"figure">, "children" | "onCopy"> & {
  /** The file name or a short title, shown in the header. */
  filename: string
  /** The source to list, with line numbers. Ignored when `diff` is passed. */
  code?: string
  /** A unified diff. Each changed line is marked with a sign and a tint. */
  diff?: CodeDiffLine[]
  /**
   * The language to highlight with Honest Prose Syntax, such as `"ts"`.
   * Defaults to the file name's extension. Pass `"plaintext"` for no colors.
   */
  language?: string
  /** Colors one line with your own highlighter. `index` counts the listed lines from zero. It replaces the built-in highlighting. */
  renderLine?: (text: string, index: number) => React.ReactNode
  /** Wrap long lines in place, keeping one gutter entry per source line. */
  wrap?: boolean
  /** Initial wrapping when uncontrolled. Defaults to horizontal scrolling. */
  defaultWrap?: boolean
  /** Called by the header toggle. Embedded views can set wrap from an external toolbar. */
  onWrapChange?: (wrap: boolean) => void
  /** Controls for the header, placed before Wrap and Copy. */
  actions?: React.ReactNode
  /** Runs after the text reaches the clipboard. */
  onCopy?: (text: string) => void
  /** Drops the frame and the header, for a surface that supplies its own, such as an Artifact Panel. */
  embedded?: boolean
  labels?: Partial<CodeViewLabels>
}

/** The extension after the last dot, or nothing for names such as "Terminal". */
function languageFromFilename(filename: string) {
  const dot = filename.lastIndexOf(".")
  return dot > 0 && dot < filename.length - 1 ? filename.slice(dot + 1).toLowerCase() : undefined
}

/**
 * A file's code, or a diff of it, with line numbers and a copy button. Lines
 * are highlighted with Honest Prose Syntax unless `renderLine` supplies colors.
 */
function CodeView({
  filename,
  code = "",
  diff,
  language: languageProp,
  renderLine,
  wrap: wrapProp,
  defaultWrap = false,
  onWrapChange,
  actions,
  onCopy,
  embedded = false,
  labels: labelsProp,
  className,
  ...props
}: CodeViewProps) {
  const labels = React.useMemo(
    () => ({ ...defaultCodeViewLabels, ...labelsProp }),
    [labelsProp]
  )
  const [wrapState, setWrapState] = React.useState(defaultWrap)
  const wrap = wrapProp ?? wrapState
  const [copyState, setCopyState] = React.useState<"idle" | "copied" | "failed">("idle")
  const resetTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(resetTimer.current), [])

  const lines: CodeDiffLine[] = diff ?? code.split("\n").map((text) => ({ text }))
  // Copy what the file would contain: a diff's removed lines are left out.
  const copyText = diff
    ? diff
        .filter((line) => line.kind !== "removed")
        .map((line) => line.text)
        .join("\n")
    : code
  const language = languageProp ?? languageFromFilename(filename)
  // A diff is highlighted as one listing, removed lines included, so each line keeps its colors.
  const syntax = useSyntax(
    diff ? diff.map((line) => line.text).join("\n") : code,
    language,
    !renderLine
  )
  const addedCount = diff?.filter((line) => line.kind === "added").length ?? 0
  const removedCount = diff?.filter((line) => line.kind === "removed").length ?? 0

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText)
      setCopyState("copied")
      onCopy?.(copyText)
    } catch {
      setCopyState("failed")
    }
    window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), COPIED_MILLISECONDS)
  }

  // Removed lines are not in the new file, so they take no number.
  const lineNumbers: (number | null)[] = []
  let nextNumber = 1
  for (const line of lines) lineNumbers.push(line.kind === "removed" ? null : nextNumber++)
  const gutterWidth = `max(2rem, ${String(nextNumber - 1).length}ch + 1.25rem)`

  const [preRef, overflowing] = useOverflowing<HTMLPreElement>()

  const listing = (
    // A thin scrollbar and a fade at the end edge show there is more to scroll.
    // The fade follows the block's scroll position and clears at the end;
    // where scroll-driven animation is unsupported, or nothing overflows, it
    // stays hidden.
    <div className="relative min-w-0 [timeline-scope:--code-view-scroll]">
      {/* A tab stop only while it overflows, so a keyboard user can scroll long lines. */}
      <pre
        ref={preRef}
        tabIndex={overflowing ? 0 : undefined}
        aria-label={filename}
        dir="ltr"
        data-wrap={wrap || undefined}
        className="m-0 overflow-x-auto py-[var(--hui-space-4)] font-mono outline-none [font-variant-ligatures:none] [font-size:var(--hui-font-size-mono-small,12px)] @min-[28rem]/code:[font-size:13px] [letter-spacing:var(--hui-letter-spacing-mono-small)] [line-height:var(--hui-line-height-mono-regular)] [scroll-timeline:--code-view-scroll_inline] supports-[selector(::-webkit-scrollbar)]:[scrollbar-color:auto]! supports-[selector(::-webkit-scrollbar)]:[scrollbar-width:auto]! [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:mx-[var(--hui-space-4)] [&::-webkit-scrollbar-track]:mb-[var(--hui-space-1)] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--hui-color-overlay-base-a5)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]"
      >
        <code
          className={cn(
            wrap ? "block w-full min-w-0" : "block w-max min-w-full",
            // The theme colors the tokens; the surface and line height stay the block's own.
            !renderLine && "honest-syntax overflow-visible [--prose-syntax-background:transparent] [--prose-syntax-leading:var(--hui-line-height-mono-regular)]"
          )}
        >
          {lines.map((line, index) => {
            const kind = line.kind ?? "context"
            const tokens = syntax?.lines[index]
            return (
              <span key={index} data-kind={kind} className={cn("flex", lineTone[kind])}>
                <span
                  aria-hidden="true"
                  style={{ width: gutterWidth }}
                  className="shrink-0 select-none pe-[var(--hui-space-3)] text-end tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
                >
                  {lineNumbers[index] ?? ""}
                </span>
                {diff && (
                  <span className={cn("me-[var(--hui-space-3)] w-[3ch] shrink-0 select-none text-center", signTone[kind])}>
                    {lineSign[kind]}
                  </span>
                )}
                <span className={cn(
                  "pe-[var(--hui-space-3)] [tab-size:2]",
                  wrap ? "min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] [&_*]:whitespace-pre-wrap" : "whitespace-pre"
                )}>
                  {renderLine ? renderLine(line.text, index) : tokens ? <SyntaxLine tokens={tokens} /> : line.text}
                  {"\n"}
                </span>
              </span>
            )
          })}
        </code>
      </pre>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 w-[var(--hui-space-8)] bg-[linear-gradient(to_left,var(--hui-color-background-base-primary),transparent)] opacity-0 rtl:bg-[linear-gradient(to_right,var(--hui-color-background-base-primary),transparent)]"
        style={{ animation: "hui-scroll-cue linear both", animationTimeline: "--code-view-scroll" }}
      />
    </div>
  )

  if (embedded) {
    return (
      <figure
        data-hui-ai=""
        data-slot="code-view"
        data-embedded=""
        // `not-prose` keeps a prose around this figure from restyling its code.
        className={cn("not-prose @container/code m-0 w-full min-w-0 text-[var(--hui-color-foreground-base-primary)]", className)}
        {...props}
      >
        {listing}
      </figure>
    )
  }

  return (
    <figure
      data-hui-ai=""
      data-slot="code-view"
      className={cn(
        // One plate: a slim header over the code, split by a hairline.
        "not-prose @container/code m-0 w-full min-w-0 overflow-hidden rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-soft)]",
        className
      )}
      {...props}
    >
      <figcaption className="flex min-h-11 min-w-0 flex-wrap items-center gap-x-[var(--hui-space-3)] gap-y-1 border-b-[0.5px] bg-[var(--hui-color-background-base-secondary)] py-1 border-[var(--hui-color-border-base-primary)] ps-[var(--hui-space-5)] pe-[var(--hui-space-3)]">
        <span aria-hidden="true" className="inline-grid size-6 shrink-0 place-items-center rounded-md bg-[var(--hui-accent-3)] text-[var(--hui-accent-11)]">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 6-4 4 4 4m10-8 4 4-4 4M12 3 8 17" />
          </svg>
        </span>
        <span title={filename} className="min-w-0 truncate font-mono font-medium text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-mono-small)] [letter-spacing:var(--hui-letter-spacing-mono-small)] [line-height:var(--hui-line-height-mono-small)]">
          {filename}
        </span>
        {diff && (
          <span className="shrink-0 [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
            <span className="text-[var(--hui-color-foreground-success-primary-hover)]">
              <span aria-hidden="true">+<span className="tabular-nums">{addedCount}</span></span>
              <span className="sr-only">{labels.added(addedCount)}</span>
            </span>{" "}
            <span className="text-[var(--hui-color-foreground-danger-primary)]">
              <span aria-hidden="true">−<span className="tabular-nums">{removedCount}</span></span>
              <span className="sr-only">{labels.removed(removedCount)}</span>
            </span>
          </span>
        )}
        <div className="ms-auto flex max-w-full flex-wrap items-center gap-[var(--hui-space-2)]">
          {actions}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={labels.wrap}
            aria-pressed={wrap}
            title={labels.wrap}
            className="text-[var(--hui-color-foreground-base-secondary)] aria-pressed:bg-[var(--hui-color-background-neutral-secondary)] aria-pressed:text-[var(--hui-color-foreground-base-primary)] [&_svg]:size-3.5"
            onClick={() => {
              if (wrapProp === undefined) setWrapState(!wrap)
              onWrapChange?.(!wrap)
            }}
          >
            <TextWrapIcon aria-hidden="true" />
          </Button>
          {/* Icon only: the header already says what is copied. The name stays
              the same while the check shows; the status below announces it. */}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={labels.copy}
            title={labels.copy}
            className="text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)] [&_svg]:size-3.5"
            onClick={() => void copy()}
          >
            {copyState === "copied" ? (
              <CheckIcon aria-hidden="true" className="text-[var(--hui-color-foreground-success-primary)]" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
          </Button>
        </div>
        <span role="status" className="sr-only">
          {copyState === "copied" ? labels.copied : copyState === "failed" ? labels.copyFailed : ""}
        </span>
      </figcaption>
      <div className="min-w-0">{listing}</div>
      {copyState === "failed" && (
        <p className="m-0 border-t-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-3)] text-[var(--hui-color-foreground-danger-primary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]">
          {labels.copyFailed}
        </p>
      )}
    </figure>
  )
}

/**
 * Whether an element overflows, so it is a keyboard tab stop only while it has
 * something to scroll. The observer reports once on `observe`, then on resize.
 */
function useOverflowing<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [overflowing, setOverflowing] = React.useState(false)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    if (typeof ResizeObserver === "undefined") return
    const update = () => setOverflowing(node.scrollWidth > node.clientWidth + 1)
    const observer = new ResizeObserver(update)
    observer.observe(node)
    if (node.firstElementChild) observer.observe(node.firstElementChild)
    return () => observer.disconnect()
  }, [])
  return [ref, overflowing] as const
}

export { CodeView }

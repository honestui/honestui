"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon, RotateCcw as ReplayIcon, Pause as PauseIcon, Play as PlayIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

/** Reads the motion preference without a hydration mismatch: the server assumes motion. */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCE_QUERY)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false
  )
}

interface InstallCommand {
  /** The tab label, such as "pnpm". */
  manager: string
  command: string
}

interface TerminalEvent {
  text: string
  /** Shown at the end of the line, such as a time or a duration. */
  time?: string
}

interface HeroInstallCommandProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** One command per package manager. The first is selected. */
  commands?: InstallCommand[]
  link?: MarketingLink
  /** A short line under the command, such as supported runtimes. */
  note?: React.ReactNode
  /** The code typed after the install, one string per line. */
  call?: string[]
  /** The response printed line by line after the call. */
  response?: string[]
  /** The file name in the terminal's title bar. */
  fileName?: string
  /** What arrives later, such as webhooks. Each prints with a time at the end of its line. */
  events?: TerminalEvent[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_COMMANDS: InstallCommand[] = [
  { manager: "npm", command: "npm install @recto/sdk" },
  { manager: "pnpm", command: "pnpm add @recto/sdk" },
  { manager: "bun", command: "bun add @recto/sdk" },
  { manager: "yarn", command: "yarn add @recto/sdk" },
]

const DEFAULT_CALL = [
  "await recto.approvals.create({",
  '  document: "doc_returns_eu",',
  "  version: 4,",
  '  approvers: ["ines@harrow.com", "tomas@harrow.com"],',
  '  due: "2026-12-10T17:00:00Z",',
  "})",
]

const DEFAULT_RESPONSE = [
  "{",
  '  "id": "apr_8Kq2xVw",',
  '  "status": "waiting",',
  '  "waiting_on": ["ines@harrow.com", "tomas@harrow.com"],',
  '  "publishes": "when everyone approves",',
  '  "url": "https://recto.app/a/apr_8Kq2xVw"',
  "}",
]

const DEFAULT_EVENTS: TerminalEvent[] = [
  { text: "approval.answered  ines@harrow.com  approved", time: "Tue 14:10" },
  { text: "approval.answered  tomas@harrow.com  approved", time: "Wed 9:44" },
  { text: "approval.completed  version 4 published", time: "Wed 9:44" },
]

type Tone = "ink" | "soft" | "string" | "key" | "event"
type LineKind = "command" | "code" | "more" | "output" | "json" | "blank" | "event"

interface TerminalLine {
  kind: LineKind
  text: string
  /** Typed a character at a time, rather than printed at once. */
  typed: boolean
  /** Printed at the end of the line once the line is complete. */
  time?: string
}

const TONE: Record<Tone, string> = {
  ink: "text-(--mkt-ink)",
  soft: "text-(--mkt-ink-soft)",
  string: "text-(--mkt-accent-ink)",
  key: "text-(--mkt-ink-soft)",
  event: "text-(--mkt-ink)",
}

/** Splits a line into colored runs: strings, object keys, and the rest. */
function tokenize(line: TerminalLine): { text: string; tone: Tone }[] {
  if (line.kind === "output") return [{ text: line.text, tone: "soft" }]
  if (line.kind === "event") return [{ text: line.text, tone: "event" }]
  const runs: { text: string; tone: Tone }[] = []
  const pattern = /"[^"]*"(?=\s*:)|"[^"]*"|^\s*[a-z]+(?=:)/g
  let cursor = 0
  for (const match of line.text.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > cursor) runs.push({ text: line.text.slice(cursor, start), tone: "ink" })
    const isKey = line.text
      .slice(start + match[0].length)
      .trimStart()
      .startsWith(":")
    runs.push({ text: match[0], tone: isKey ? "key" : "string" })
    cursor = start + match[0].length
  }
  if (cursor < line.text.length) runs.push({ text: line.text.slice(cursor), tone: "ink" })
  return runs
}

/** The prompt drawn before a line, if any. */
const PROMPT: Partial<Record<LineKind, string>> = {
  command: "$ ",
  code: "> ",
  more: "  ",
  event: "← ",
}

function TerminalText({ line, chars }: { line: TerminalLine; chars: number }) {
  const runs = tokenize(line).reduce<{ text: string; tone: Tone; start: number }[]>((list, run) => {
    const last = list[list.length - 1]
    list.push({ ...run, start: last ? last.start + last.text.length : 0 })
    return list
  }, [])
  return (
    <>
      {PROMPT[line.kind] && (
        <span
          className={cn(
            "select-none",
            line.kind === "event" ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink-soft)"
          )}
        >
          {PROMPT[line.kind]}
        </span>
      )}
      {runs.map((run, index) => {
        if (run.start >= chars) return null
        const text = run.text.slice(0, chars - run.start)
        return (
          <span key={index} className={TONE[run.tone]}>
            {text}
          </span>
        )
      })}
    </>
  )
}

/** Each step reveals one more character or one more line, after a delay. */
function buildSteps(lines: TerminalLine[]) {
  const steps: { line: number; chars: number; delay: number }[] = []
  lines.forEach((line, index) => {
    const previous = lines[index - 1]
    // Events arrive later: the longest pause, so they read as a callback.
    const pause =
      line.kind === "event" && previous?.kind !== "event"
        ? 1100
        : line.kind === "event"
          ? 520
          : previous?.kind === "command" || previous?.kind === "blank"
            ? 380
            : 0
    if (line.typed) {
      for (let char = 1; char <= line.text.length; char++) {
        const delay = char === 1 ? pause + 140 : line.kind === "command" ? 38 : 16
        steps.push({ line: index, chars: char, delay })
      }
    } else {
      steps.push({ line: index, chars: line.text.length, delay: pause + 70 })
    }
  })
  return steps
}

/** A line's time, set at the end of the line in the soft tone. */
function LineTime({ time }: { time?: string }) {
  if (!time) return null
  return (
    <span className="ms-auto hidden shrink-0 ps-6 text-(--mkt-ink-soft) tabular-nums select-none sm:inline">
      {time}
    </span>
  )
}

/**
 * The terminal is the hero: it installs, makes the call, prints the answer,
 * and later prints the callbacks as people approve. The headline runs across
 * the top; the paragraph and the install line to copy sit beside the terminal.
 */
export function HeroInstallCommand({
  title = "Approvals as an API call.",
  description = "Ask for sign-off from your own product. Recto holds the version still, reminds the right people, and calls you back when the last one says yes.",
  commands = DEFAULT_COMMANDS,
  link = { label: "Read the API reference", href: "#docs" },
  note,
  call = DEFAULT_CALL,
  response = DEFAULT_RESPONSE,
  fileName = "~/harrow-shop",
  events = DEFAULT_EVENTS,
  id,
  className,
}: HeroInstallCommandProps) {
  const titleId = React.useId()
  const reduce = usePrefersReducedMotion()
  const [manager, setManager] = React.useState(commands[0]?.manager ?? "")
  const [manual, setManual] = React.useState(false)
  const commandRef = React.useRef<HTMLSpanElement>(null)
  const [copied, setCopied] = React.useState(false)
  const command = commands.find((item) => item.manager === manager) ?? commands[0]

  const lines = React.useMemo<TerminalLine[]>(
    () => [
      { kind: "command", text: command?.command ?? "", typed: true },
      { kind: "output", text: "added 1 package, audited 214 packages", typed: false, time: "812ms" },
      { kind: "blank", text: "", typed: false },
      ...call.map((text, index) => ({
        kind: index === 0 ? ("code" as const) : ("more" as const),
        text,
        typed: true,
      })),
      ...response.map((text, index) => ({
        kind: "json" as const,
        text,
        typed: false,
        time: index === 0 ? "142ms" : undefined,
      })),
      ...(events.length > 0 ? [{ kind: "blank" as const, text: "", typed: false }] : []),
      ...events.map((event) => ({
        kind: "event" as const,
        text: event.text,
        typed: false,
        time: event.time,
      })),
    ],
    [command, call, response, events]
  )
  const steps = React.useMemo(() => buildSteps(lines), [lines])

  // -1 waits for the terminal to scroll into view.
  const [step, setStep] = React.useState(-1)
  const terminal = React.useRef<HTMLDivElement>(null)
  const done = reduce || step >= steps.length - 1

  const [paused, setPaused] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  React.useEffect(() => {
    const node = terminal.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting) setStep((current) => Math.max(current, 0))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (!visible || paused || done || step < 0) return
    const timer = window.setTimeout(() => setStep((current) => current + 1), steps[step + 1].delay)
    return () => window.clearTimeout(timer)
  }, [step, steps, visible, paused, done])

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copyRequest = React.useRef(0)
  const copy = async () => {
    if (!command) return
    const request = ++copyRequest.current
    try {
      await navigator.clipboard.writeText(command.command)
      if (request !== copyRequest.current) return
      setManual(false)
      setCopied(true)
    } catch {
      if (request !== copyRequest.current) return
      setCopied(false)
      setManual(true)
      if (commandRef.current) {
        const range = document.createRange()
        range.selectNodeContents(commandRef.current)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      }
    }
  }

  const current = done ? { line: lines.length - 1, chars: Infinity } : steps[Math.max(step, 0)]
  const started = done || step >= 0
  const lineClass = "flex min-h-[1.65em] items-baseline"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 3vw, 4.5rem)" }}
    >
      <MarketingContainer>
        {/* The line runs across the page; under it, the words beside the terminal. */}
        <MarketingHeading
          as="h1"
          size="hero"
          id={titleId}
          className="mkt-enter -ms-[0.045em] max-w-[13em] [text-wrap:balance]"
        >
          {title}
        </MarketingHeading>
        <div className="mt-10 grid gap-x-(--mkt-column-gap) gap-y-12 lg:mt-[clamp(2.5rem,1rem+2.4vw,3.5rem)] lg:grid-cols-12">
          <div className="flex min-w-0 flex-col lg:col-span-5">
            {description && (
              <p
                className="mkt-enter mkt-lead m-0 max-w-[30rem] [text-wrap:pretty]"
                style={{ "--mkt-step": 1 } as React.CSSProperties}
              >
                {description}
              </p>
            )}

            <div
              className="mkt-enter mt-10"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            >
              <div className="max-w-[30rem] rounded-(--mkt-radius-control) border border-solid border-(--mkt-line-strong) bg-(--mkt-frame)">
                <Tabs
                  value={manager}
                  onValueChange={(value) => {
                    copyRequest.current++
                    setManager(value as string)
                    setCopied(false)
                    setManual(false)
                    // The terminal runs the install again with the chosen manager.
                    if (step >= 0) setStep(paused ? Infinity : 0)
                    setPaused(false)
                  }}
                  size="medium"
                >
                  <TabsList
                    variant="plain"
                    aria-label="Package manager"
                    className="justify-start gap-4 sm:gap-6 border-b border-(--mkt-line) px-4"
                    indicatorClassName="bg-(--mkt-ink)"
                  >
                    {commands.map((item) => (
                      <TabsTab
                        key={item.manager}
                        value={item.manager}
                        className="h-11 px-0 [font-size:0.875rem]"
                      >
                        {item.manager}
                      </TabsTab>
                    ))}
                  </TabsList>
                </Tabs>
                <div className="flex min-h-14 items-center gap-2 py-2 ps-3 pe-2 sm:ps-4">
                  <code className="min-w-0 flex-1 [overflow-wrap:anywhere] font-(family-name:--hui-font-mono) text-[0.9375rem] leading-6 text-(--mkt-ink)">
                    <span aria-hidden="true" className="text-(--mkt-ink-soft) select-none">
                      ${" "}
                    </span>
                    <span ref={commandRef} className="select-all">{command?.command}</span>
                  </code>
                  <Button
                    variant="ghost"
                    onClick={copy}
                    aria-label={copied ? "Copied" : `Copy ${command?.command ?? "command"}`}
                    className="sm:min-w-[5.75rem] gap-1.5 [font-size:0.875rem]"
                  >
                    {copied ? (
                      <CheckIcon aria-hidden="true" className="text-(--mkt-accent-ink)" />
                    ) : (
                      <CopyIcon aria-hidden="true" />
                    )}
                    <span className="max-sm:sr-only">{copied ? "Copied" : "Copy"}</span>
                  </Button>
                </div>
              </div>
              <p role="status" className={manual ? "mkt-meta mt-2" : "sr-only"}>
                {manual ? "Clipboard unavailable. Copy the selected command manually." : copied ? "Command copied to the clipboard" : ""}
              </p>
              <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                {link && <TextLink link={link} />}
                {note && <p className="mkt-meta">{note}</p>}
              </div>
            </div>
          </div>

          <div
            ref={terminal}
            data-theme="dark"
            data-mkt-surface="inverse"
            className="mkt-enter flex min-w-0 flex-col overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-inverse) text-(--mkt-ink) lg:col-span-7"
            style={{ "--mkt-step": 2 } as React.CSSProperties}
          >
            <div className="flex h-13 shrink-0 items-center gap-4 border-b border-(--mkt-line) ps-5 pe-2.5 sm:ps-7">
              <span className="truncate font-(family-name:--hui-font-mono) text-[0.8125rem] text-(--mkt-ink-soft)">
                {fileName}
              </span>
              {!reduce && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (done) {
                      setStep(0)
                      setPaused(false)
                    } else {
                      setPaused((value) => !value)
                    }
                  }}
                  className="ms-auto gap-1.5 text-(--mkt-ink-soft) [font-size:0.8125rem] hover:text-(--mkt-ink)"
                >
                  {done ? <ReplayIcon aria-hidden="true" /> : paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                  {done ? "Replay" : paused ? "Resume" : "Pause"}
                </Button>
              )}
            </div>

            <div className="relative min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-6">
              <pre className="sr-only">
                {lines
                  .map((line) => (PROMPT[line.kind] ?? "") + line.text + (line.time ? `  ${line.time}` : ""))
                  .join("\n")}
              </pre>
              {/* The finished output, invisible, holds the height while it types. */}
              <div
                aria-hidden="true"
                className="grid min-w-0 grid-cols-1 font-(family-name:--hui-font-mono) text-[0.8125rem] leading-[1.65] sm:text-[0.875rem] lg:text-[0.8125rem] xl:text-[0.9375rem]"
              >
                <pre className="invisible m-0 [grid-area:1/1] font-[inherit] min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {lines.map((line, index) => (
                    <span key={index} className={lineClass}>
                      <span className="min-w-0">
                        <TerminalText line={line} chars={Infinity} />
                      </span>
                      <LineTime time={line.time} />
                    </span>
                  ))}
                  <span className={lineClass}>$</span>
                </pre>
                <pre className="m-0 [grid-area:1/1] font-[inherit] min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {started &&
                    lines.slice(0, current.line + 1).map((line, index) => {
                      const isCurrent = index === current.line
                      const complete = !isCurrent || done || current.chars >= line.text.length
                      return (
                        <span
                          key={index}
                          className={cn(
                            lineClass,
                            line.kind === "event" &&
                              "motion-safe:animate-[hero-install-in_420ms_var(--mkt-ease)_both]"
                          )}
                        >
                          <span className="min-w-0">
                            <TerminalText line={line} chars={isCurrent ? current.chars : Infinity} />
                            {isCurrent && !done && (
                              <span className="ms-px inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] bg-(--mkt-ink-soft)" />
                            )}
                          </span>
                          {complete && <LineTime time={line.time} />}
                        </span>
                      )
                    })}
                  {done && (
                    <span className={lineClass}>
                      <span>
                        <span className="text-(--mkt-ink-soft)">$ </span>
                        <span className="inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] bg-(--mkt-ink-soft)" />
                      </span>
                    </span>
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </MarketingContainer>
      <style>{`@keyframes hero-install-in { from { opacity: 0; transform: translateY(6px); } }`}</style>
    </MarketingSection>
  )
}

export type { HeroInstallCommandProps, InstallCommand, TerminalEvent }

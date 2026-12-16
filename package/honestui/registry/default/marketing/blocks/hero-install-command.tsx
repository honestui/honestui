"use client"

import * as React from "react"
import {
  ArrowRight,
  Terminal,
  Check as CheckIcon,
  Copy as CopyIcon,
  RotateCcw as ReplayIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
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
  key: "text-[#b4cfeb]",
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
        const delay = char === 1 ? pause + 100 : 12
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

/** The sample request and response stay available during playback. */
function RequestInspector({
  call,
  response,
  events,
}: {
  call: string[]
  response: string[]
  events: TerminalEvent[]
}) {
  const examples = [
    { label: "Request", lines: call },
    { label: "Response", lines: response },
    { label: "Events", lines: events.map(({ text }) => text) },
  ]
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            className="mkt-link group/code inline-flex cursor-pointer items-center gap-2 text-[15px] font-medium"
          />
        }
      >
        Inspect example
        <ArrowRight
          className="size-4 motion-safe:transition-transform motion-safe:group-hover/code:translate-x-1"
          aria-hidden="true"
        />
      </DialogTrigger>
      <DialogPopup className="w-[35rem] max-w-[calc(100vw-24px)] rounded-2xl">
        <div className="p-5 sm:p-7">
          <DialogTitle className="pe-8 text-xl tracking-tight">Request and response</DialogTitle>
          <DialogDescription className="mt-1 text-sm leading-relaxed">
            A simulated approval. No request leaves this page.
          </DialogDescription>
          {examples.map(
            ({ label, lines }) =>
              lines.length > 0 && (
                <section key={label} className="mt-5">
                  <h3 data-slot="section-title" className="mb-2 text-sm font-medium">
                    {label}
                  </h3>
                  <pre className="rounded-xl bg-(--mkt-wash) p-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {lines.join("\n")}
                  </pre>
                </section>
              )
          )}
        </div>
      </DialogPopup>
    </Dialog>
  )
}

/** The meter follows the terminal, including pauses and package changes. */
export function HeroInstallCommand({
  title = "Approvals in one API call.",
  description = "Send a document for review. Recto tracks every decision and sends a webhook when it’s approved.",
  commands = DEFAULT_COMMANDS,
  link,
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
      { kind: "command", text: command?.command ?? "", typed: false },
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
  const kind = lines[current.line]?.kind
  const phase =
    kind === "event" ? "Webhooks" : kind === "json" ? "Response" : current.line < 3 ? "Installing" : "Request"
  const lineClass = "flex min-h-[1.65em] items-baseline"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn(
        "isolate overflow-hidden bg-[#eff8f2] [--signal:#14634f] dark:bg-[#0f1b19] dark:[--signal:#96e8bf]",
        className
      )}
    >
      {/* A bundle of traces passes behind the terminal. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-1 overflow-hidden text-[var(--signal)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(currentColor_0.7px,transparent_0.9px)] bg-size-[18px_18px] opacity-[.17] [mask-image:linear-gradient(to_bottom,transparent_25%,black)]" />
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full"
          fill="none"
          stroke="currentColor"
          strokeWidth=".9"
        >
          {Array.from({ length: 38 }, (_, i) => (
            <path
              key={i}
              opacity=".27"
              d={`M-120 ${656 + i * 7} H${180 + i * 6} C${570 + i * 5} ${656 + i * 7} ${400 + i * 8} ${960 + i * 4} 830 ${620 + i * 4} S${1130 + i * 5} ${50 + i * 7} 1630 ${-150 + i * 8}`}
            />
          ))}
        </svg>
      </div>
      <MarketingContainer className="flex min-h-[min(52rem,calc(100svh-var(--mkt-section)))] items-center">
        <div className="grid w-full items-center gap-x-(--mkt-column-gap) gap-y-12 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col lg:col-span-5">
            <div className="mkt-enter mb-6 flex items-center gap-2.5 font-mono text-[13px] font-medium text-[var(--signal)]">
              <Terminal className="size-5" aria-hidden="true" />
              Recto SDK
            </div>
            <MarketingHeading
              as="h1"
              size="hero"
              id={titleId}
              className="mkt-enter -ms-[0.04em] mb-5 max-w-[11ch] [--mkt-size-hero:clamp(2.75rem,6vw,4.625rem)]"
            >
              {title}
            </MarketingHeading>
            {description && (
              <p
                className="mkt-enter mkt-lead m-0 max-w-[30rem] [text-wrap:pretty]"
                style={{ "--mkt-step": 1 } as React.CSSProperties}
              >
                {description}
              </p>
            )}

            <div className="mkt-enter mt-8" style={{ "--mkt-step": 2 } as React.CSSProperties}>
              <div className="max-w-[27rem] overflow-hidden rounded-[16px] border border-(--mkt-line) bg-(--mkt-frame) shadow-[0_2px_4px_rgb(5_36_15/.035)]">
                <Tabs
                  value={manager}
                  onValueChange={(value) => {
                    copyRequest.current++
                    setManager(value as string)
                    setCopied(false)
                    setManual(false)
                    // The terminal runs the install again with the chosen manager.
                    if (step >= 0) setStep(0)
                    setPaused(false)
                  }}
                  size="medium"
                >
                  <TabsList
                    variant="plain"
                    aria-label="Package manager"
                    className="justify-start gap-5 border-b border-(--mkt-line) px-4 sm:gap-6"
                    indicatorClassName="bg-[var(--signal)]"
                  >
                    {commands.map((item) => (
                      <TabsTab
                        key={item.manager}
                        value={item.manager}
                        className="h-10 min-w-0 px-0 font-mono [font-size:13px]"
                      >
                        {item.manager}
                      </TabsTab>
                    ))}
                  </TabsList>
                </Tabs>
                <div className="flex min-h-14 items-center gap-2 py-2 ps-3 pe-2 sm:ps-4">
                  <code className="min-w-0 flex-1 [overflow-wrap:anywhere] font-(family-name:--hui-font-mono) text-[13px] sm:text-[14px] leading-6 text-(--mkt-ink)">
                    <span aria-hidden="true" className="text-[var(--signal)] select-none">
                      ${" "}
                    </span>
                    <span ref={commandRef} className="select-all">
                      {command?.command}
                    </span>
                  </code>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={copy}
                    aria-label={copied ? "Copied" : `Copy ${command?.command ?? "command"}`}
                    className="sm:min-w-20 gap-1.5 [font-size:0.875rem]"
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
                {manual
                  ? "Clipboard unavailable. Copy the selected command manually."
                  : copied
                    ? "Command copied to the clipboard"
                    : ""}
              </p>
              <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-[var(--signal)]">
                {link ? (
                  <TextLink link={link} />
                ) : (
                  <RequestInspector call={call} response={response} events={events} />
                )}
                {note && <p className="mkt-meta">{note}</p>}
              </div>
            </div>
          </div>

          <div
            ref={terminal}
            data-theme="dark"
            data-mkt-surface="inverse"
            className="mkt-enter flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0f201e] text-(--mkt-ink) shadow-[0_2px_8px_#08302922,0_32px_72px_-24px_#042f2a59,0_0_0_6px_#53817420] lg:col-span-7"
            style={
              {
                "--mkt-step": 2,
                "--mkt-ink": "#f1f7f1",
                "--mkt-ink-soft": "#a1b8b4",
                "--mkt-accent-ink": "#98e4bf",
              } as React.CSSProperties
            }
          >
            <div className="flex h-13 shrink-0 items-center gap-4 border-b border-(--mkt-line) bg-white/[.025] ps-4 pe-2.5 sm:ps-6">
              <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-[#f18c82]" />
                <span className="size-2.5 rounded-full bg-[#f3c577]" />
                <span className="size-2.5 rounded-full bg-[#77d3a3]" />
              </span>
              <span className="truncate font-mono text-[13px] text-(--mkt-ink-soft)">{fileName}</span>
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
                  {done ? (
                    <ReplayIcon aria-hidden="true" />
                  ) : paused ? (
                    <PlayIcon aria-hidden="true" />
                  ) : (
                    <PauseIcon aria-hidden="true" />
                  )}
                  {done ? "Replay" : paused ? "Resume" : "Pause"}
                </Button>
              )}
            </div>

            <div className="relative min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-5">
              <pre className="sr-only">
                {lines
                  .map((line) => (PROMPT[line.kind] ?? "") + line.text + (line.time ? `  ${line.time}` : ""))
                  .join("\n")}
              </pre>
              {/* The finished output, invisible, holds the height while it types. */}
              <div
                aria-hidden="true"
                className="grid min-w-0 grid-cols-1 font-(family-name:--hui-font-mono) text-[12px] leading-[1.65] sm:text-[14px] lg:text-[13px] xl:text-[14px]"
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
                  {lines.slice(0, current.line + 1).map((line, index) => {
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
            <div className="flex items-center justify-between gap-4 border-t border-(--mkt-line) px-4 py-3 font-mono text-xs sm:px-6">
              <span className="flex items-center gap-2 text-(--mkt-accent-ink)">
                <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                {done ? "Complete" : paused ? "Paused" : phase}
              </span>
              <span className="flex h-3 max-w-[42%] items-stretch gap-[3px]" aria-hidden="true">
                {Array.from({ length: 28 }, (_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "w-[3px] rounded-xs motion-safe:transition-colors",
                      done || step > (i * steps.length) / 28 ? "bg-[#89e2bb]" : "bg-white/20"
                    )}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </MarketingContainer>
      <style>{`@keyframes hero-install-in { from { opacity: 0; transform: translateY(6px); } }`}</style>
    </MarketingSection>
  )
}

export type { HeroInstallCommandProps, InstallCommand, TerminalEvent }

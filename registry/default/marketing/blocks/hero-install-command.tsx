"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon, RotateCcw as ReplayIcon } from "honestui/icons"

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
  '  "version": 4,',
  '  "approvers": [',
  '    { "email": "ines@harrow.com", "status": "waiting" },',
  '    { "email": "tomas@harrow.com", "status": "waiting" }',
  "  ],",
  '  "publishes": "when everyone approves",',
  '  "url": "https://recto.app/a/apr_8Kq2xVw"',
  "}",
]

type Tone = "ink" | "soft" | "string" | "key"
type LineKind = "command" | "code" | "more" | "output" | "json" | "blank"

interface TerminalLine {
  kind: LineKind
  text: string
  /** Typed a character at a time, rather than printed at once. */
  typed: boolean
}

const TONE: Record<Tone, string> = {
  ink: "text-(--mkt-ink)",
  soft: "text-(--mkt-ink-soft)",
  string: "text-(--mkt-accent-ink)",
  key: "text-(--mkt-ink-soft)",
}

/** Splits a line into colored runs: strings, object keys, and the rest. */
function tokenize(line: TerminalLine): { text: string; tone: Tone }[] {
  if (line.kind === "output") return [{ text: line.text, tone: "soft" }]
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
const PROMPT: Partial<Record<LineKind, string>> = { command: "$ ", code: "> ", more: "  " }

function TerminalText({ line, chars }: { line: TerminalLine; chars: number }) {
  const runs = tokenize(line).reduce<{ text: string; tone: Tone; start: number }[]>((list, run) => {
    const last = list[list.length - 1]
    list.push({ ...run, start: last ? last.start + last.text.length : 0 })
    return list
  }, [])
  return (
    <>
      {PROMPT[line.kind] && (
        <span className="text-(--mkt-ink-soft) select-none">{PROMPT[line.kind]}</span>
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
    const pause = previous?.kind === "command" || previous?.kind === "blank" ? 380 : 0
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

/** A copyable install command on the left, and a terminal that runs it on the right. */
export function HeroInstallCommand({
  title = "Approvals as an API call.",
  description = "Ask for sign-off from your own product. Recto holds the version still, reminds the right people, and calls you back when the last one says yes.",
  commands = DEFAULT_COMMANDS,
  link = { label: "Read the API reference", href: "#docs" },
  note = "Node 18 and later, Deno and Bun. Types included.",
  call = DEFAULT_CALL,
  response = DEFAULT_RESPONSE,
  fileName = "approve.mjs",
  id,
  className,
}: HeroInstallCommandProps) {
  const titleId = React.useId()
  const reduce = usePrefersReducedMotion()
  const [manager, setManager] = React.useState(commands[0]?.manager ?? "")
  const [copied, setCopied] = React.useState(false)
  const command = commands.find((item) => item.manager === manager) ?? commands[0]

  const lines = React.useMemo<TerminalLine[]>(
    () => [
      { kind: "command", text: command?.command ?? "", typed: true },
      { kind: "output", text: "added 1 package in 0.8s", typed: false },
      { kind: "blank", text: "", typed: false },
      ...call.map((text, index) => ({
        kind: index === 0 ? ("code" as const) : ("more" as const),
        text,
        typed: true,
      })),
      { kind: "blank", text: "", typed: false },
      ...response.map((text) => ({ kind: "json" as const, text, typed: false })),
    ],
    [command, call, response]
  )
  const steps = React.useMemo(() => buildSteps(lines), [lines])

  // -1 waits for the terminal to scroll into view.
  const [step, setStep] = React.useState(-1)
  const terminal = React.useRef<HTMLDivElement>(null)
  const done = reduce || step >= steps.length - 1

  React.useEffect(() => {
    const node = terminal.current
    if (!node || step !== -1) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStep(0)
          observer.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [step])

  React.useEffect(() => {
    if (reduce || step < 0 || step >= steps.length - 1) return
    const timer = window.setTimeout(() => setStep((current) => current + 1), steps[step + 1].delay)
    return () => window.clearTimeout(timer)
  }, [step, steps, reduce])

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    if (!command) return
    try {
      await navigator.clipboard.writeText(command.command)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const current = done ? { line: lines.length - 1, chars: Infinity } : steps[Math.max(step, 0)]
  const started = done || step >= 0

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 4.6vw, 6.5rem)" }}
    >
      <MarketingContainer>
        <div className="grid gap-x-[clamp(2.5rem,1rem+4vw,5rem)] gap-y-12 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 lg:col-span-5">
            <MarketingHeading as="h1" size="product" id={titleId} className="mkt-enter">
              {title}
            </MarketingHeading>
            {description && (
              <p
                className="mkt-enter mkt-lead mt-6 max-w-[32rem]"
                style={{ "--mkt-step": 1 } as React.CSSProperties}
              >
                {description}
              </p>
            )}

            <div
              className="mkt-enter mt-9 max-w-[30rem] rounded-(--mkt-radius-control) border-[0.5px] border-(--mkt-line-strong) bg-(--mkt-frame)"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            >
              <Tabs
                value={manager}
                onValueChange={(value) => setManager(value as string)}
                size="medium"
              >
                <TabsList
                  variant="plain"
                  aria-label="Package manager"
                  className="justify-start gap-5 border-b-[0.5px] border-(--mkt-line) px-4"
                  indicatorClassName="bg-(--mkt-ink)"
                >
                  {commands.map((item) => (
                    <TabsTab key={item.manager} value={item.manager} className="h-10 px-0">
                      {item.manager}
                    </TabsTab>
                  ))}
                </TabsList>
              </Tabs>
              <div className="flex items-center gap-3 py-2 ps-4 pe-2">
                <code className="min-w-0 flex-1 truncate font-(family-name:--hui-font-mono) text-[0.875rem] leading-6 text-(--mkt-ink)">
                  <span aria-hidden="true" className="text-(--mkt-ink-soft) select-none">
                    ${" "}
                  </span>
                  {command?.command}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copy}
                  aria-label={copied ? "Copied" : `Copy ${command?.command ?? "command"}`}
                  className="min-w-[5.5rem] gap-1.5"
                >
                  {copied ? (
                    <CheckIcon aria-hidden="true" className="text-(--mkt-accent-ink)" />
                  ) : (
                    <CopyIcon aria-hidden="true" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
            <p role="status" className="sr-only">
              {copied ? "Command copied to the clipboard" : ""}
            </p>

            <div
              className="mkt-enter mt-6 flex flex-col items-start gap-x-6 gap-y-3"
              style={{ "--mkt-step": 3 } as React.CSSProperties}
            >
              {link && <TextLink link={link} />}
              {note && <p className="mkt-meta">{note}</p>}
            </div>
          </div>

          <div
            ref={terminal}
            data-theme="dark"
            data-mkt-surface="inverse"
            className="mkt-enter min-w-0 overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-inverse) text-(--mkt-ink) lg:col-span-7"
            style={{ "--mkt-step": 2 } as React.CSSProperties}
          >
            <div className="flex h-12 items-center justify-between gap-4 border-b-[0.5px] border-(--mkt-line) ps-5 pe-2.5">
              <span className="truncate font-(family-name:--hui-font-mono) text-[0.8125rem] text-(--mkt-ink-soft)">
                {fileName}
              </span>
              {!reduce && (
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setStep(0)}
                  className="gap-1.5 text-(--mkt-ink-soft)"
                >
                  <ReplayIcon aria-hidden="true" />
                  Replay
                </Button>
              )}
            </div>

            <div className="relative px-5 py-5 sm:px-6">
              <pre className="sr-only">
                {lines.map((line) => (PROMPT[line.kind] ?? "") + line.text).join("\n")}
              </pre>
              {/* The finished output, invisible, holds the height while it types. */}
              <div
                aria-hidden="true"
                className="grid font-(family-name:--hui-font-mono) text-[0.8125rem] leading-[1.7] sm:text-[0.875rem]"
              >
                <pre className="invisible m-0 [grid-area:1/1] font-[inherit] break-words whitespace-pre-wrap">
                  {lines.map((line, index) => (
                    <span key={index} className="block min-h-[1.7em]">
                      <TerminalText line={line} chars={Infinity} />
                    </span>
                  ))}
                  <span className="block min-h-[1.7em]">$</span>
                </pre>
                <pre className="m-0 [grid-area:1/1] font-[inherit] break-words whitespace-pre-wrap">
                  {started &&
                    lines.slice(0, current.line + 1).map((line, index) => {
                      const isCurrent = index === current.line
                      return (
                        <span key={index} className="block min-h-[1.7em]">
                          <TerminalText line={line} chars={isCurrent ? current.chars : Infinity} />
                          {isCurrent && !done && (
                            <span className="ms-px inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] bg-(--mkt-ink-soft)" />
                          )}
                        </span>
                      )
                    })}
                  {done && (
                    <span className="block min-h-[1.7em]">
                      <span className="text-(--mkt-ink-soft)">$ </span>
                      <span className="inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em] bg-(--mkt-ink-soft)" />
                    </span>
                  )}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroInstallCommandProps, InstallCommand }

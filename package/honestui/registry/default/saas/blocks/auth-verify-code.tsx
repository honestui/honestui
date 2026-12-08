"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Clock as ClockIcon,
  Copy as CopyIcon,
  Laptop as LaptopIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"
import { OTPField, OTPFieldInput, OTPFieldSeparator } from "@/registry/default/ui/otp-field"
import { Spinner } from "@/registry/default/ui/spinner"

/* --------------------------------------------------------------- Types */

interface SignInDevice {
  /** e.g. Chrome */
  browser: string
  /** e.g. macOS */
  system: string
  /** Where the sign-in comes from, e.g. Lisbon, Portugal. */
  place: string
}

interface AuthVerifyCodeProps {
  /** Where the code was sent. */
  email?: string
  /** The workspace people land in once verified. */
  workspace?: string
  /** Number of digits. */
  length?: number
  /** Check a code. Resolve true when it matches. The default accepts `demoCode`. */
  onVerify?: (code: string, email: string) => boolean | Promise<boolean>
  /** Send a new code, to the same or a changed address. */
  onResend?: (email: string) => void | Promise<void>
  /** Called once the code is right. */
  onVerified?: (email: string) => void
  /** The code the default check accepts, and the one the email shows. Each resend makes a new one. */
  demoCode?: string
  /** Seconds before another code can be sent. */
  resendSeconds?: number
  /** Seconds a code works for. */
  codeLifetime?: number
  /** Wrong codes allowed before a new one is needed. */
  maxAttempts?: number
  /** The browser and place this sign-in comes from, as the email names them. */
  device?: SignInDevice
  /** The clock time the first code was sent, e.g. "09:41". Later times count on from it. */
  sentAt?: string
  /** Shows the email beside the field, so the demo can be tried. Turn off in production. */
  showInboxPreview?: boolean
  className?: string
}

interface SentCode {
  code: string
  /** Clock time, e.g. "09:41". */
  at: string
  to: string
}

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--caution:#a85400] [--problem:#a0161d] [--good:#1c6b46] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_24px_48px_-24px_rgb(0_0_0/0.16)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--panel:#f5f5f6] [--glimpse:#ffffff] [--band:#f5f5f6] [--under:#fbfbfb] [--under-2:#f9f9fa] [--tile:#1b1b1d] [--tile-ink:#ffffff] dark:[--caution:#ffb454] dark:[--problem:#ff9a9c] dark:[--good:#7fd6a5] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08),0_24px_48px_-24px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1c1c1e] dark:[--panel:#161618] dark:[--glimpse:#1e1e20] dark:[--band:#28282b] dark:[--under:#1b1b1d] dark:[--under-2:#19191b] dark:[--tile:#ececee] dark:[--tile-ink:#111112]"

const SECONDARY = "text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)]"
const TEXT_LINK = cn("rounded-[var(--hui-radius-1)] underline-offset-4 hover:text-[var(--hui-color-foreground-base-primary)] hover:underline", FOCUS)

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** "09:41" plus some minutes, as a clock time. */
function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number)
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`
}

function spaced(code: string) {
  const half = Math.ceil(code.length / 2)
  return `${code.slice(0, half)} ${code.slice(half)}`
}

/** A fresh code for a resend that differs from the last one. */
function nextCode(previous: string, length: number) {
  let value = previous
  while (value === previous) value = String(Math.floor(Math.random() * 10 ** length)).padStart(length, "0")
  return value
}

function RectoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path
        d="M3.6 4.2h5.9v11.6H3.6a1.1 1.1 0 0 1-1.1-1.1V5.3c0-.6.5-1.1 1.1-1.1Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M10.5 2.5h5.4c.9 0 1.6.7 1.6 1.6v11.8c0 .9-.7 1.6-1.6 1.6h-5.4v-15Z" fill="currentColor" />
    </svg>
  )
}

type Mode = "code" | "change-email" | "verified"
type Status = "idle" | "checking" | "wrong" | "old" | "expired" | "locked" | "right"

/* --------------------------------------------------------------- Block */

export function AuthVerifyCode({
  email: initialEmail = "ines@harrow.co",
  workspace = "Harrow Legal",
  length = 6,
  onVerify,
  onResend,
  onVerified,
  demoCode = "482913",
  resendSeconds = 30,
  codeLifetime = 600,
  maxAttempts = 5,
  device = { browser: "Chrome", system: "macOS", place: "Lisbon, Portugal" },
  sentAt = "09:41",
  showInboxPreview = true,
  className,
}: AuthVerifyCodeProps) {
  const titleId = React.useId()
  const uid = React.useId()
  const fieldId = `${uid}-code`
  const messageId = `${uid}-message`
  const emailFieldId = `${uid}-email`
  const emailErrorId = `${uid}-email-error`

  const [mode, setMode] = React.useState<Mode>("code")
  const [email, setEmail] = React.useState(initialEmail)
  const [draftEmail, setDraftEmail] = React.useState("")
  const [draftError, setDraftError] = React.useState<string | null>(null)
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<Status>("idle")
  const [attemptsLeft, setAttemptsLeft] = React.useState(maxAttempts)
  // When the first and newest codes went out, and the time now. Drives the resend wait and expiry.
  const [clock, setClock] = React.useState<{ first: number | null; sent: number | null; now: number }>({
    first: null,
    sent: null,
    now: 0,
  })
  const [sending, setSending] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [sent, setSent] = React.useState<SentCode[]>([{ code: demoCode, at: sentAt, to: initialEmail }])
  const [copied, setCopied] = React.useState(false)

  const groupRef = React.useRef<HTMLDivElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const emailInputRef = React.useRef<HTMLInputElement>(null)
  const shownMode = React.useRef<Mode>("code")

  const latest = sent[sent.length - 1]
  const expiresAt = addMinutes(latest.at, Math.round(codeLifetime / 60))
  const elapsed = clock.sent ? Math.max(0, Math.floor((clock.now - clock.sent) / 1000)) : 0
  const secondsLeft = Math.max(0, resendSeconds - elapsed)
  const expired = elapsed >= codeLifetime
  const shownStatus: Status = expired && (status === "idle" || status === "wrong" || status === "old") ? "expired" : status

  // Read the clock once a second while a code is out and not used yet.
  const ticking = mode !== "verified" && !expired
  React.useEffect(() => {
    if (!ticking) return
    const tick = () =>
      setClock((c) => {
        const now = Date.now()
        return { first: c.first ?? now, sent: c.sent ?? now, now }
      })
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [ticking])

  React.useEffect(() => {
    if (shownMode.current === mode) return
    shownMode.current = mode
    if (mode === "change-email") emailInputRef.current?.focus()
    else if (mode === "code") requestAnimationFrame(() => document.getElementById(fieldId)?.focus())
    else headingRef.current?.focus()
  }, [mode, fieldId])

  function focusFirstSlot() {
    requestAnimationFrame(() => document.getElementById(fieldId)?.focus())
  }

  function shake() {
    const el = groupRef.current
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    el.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-7px)" },
        { transform: "translateX(6px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(2px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 360, easing: "ease-out" }
    )
  }

  async function verify(value: string) {
    if (status === "checking" || status === "locked" || status === "right") return
    setNotice(null)
    if (expired) {
      setStatus("expired")
      shake()
      return
    }
    setStatus("checking")
    const check = onVerify ?? (async (c: string) => (await wait(600), c === latest.code))
    const ok = await check(value, email)
    if (ok) {
      setStatus("right")
      await wait(500)
      setMode("verified")
      onVerified?.(email)
      return
    }
    const left = attemptsLeft - 1
    setAttemptsLeft(left)
    const fromOlder = !onVerify && sent.slice(0, -1).some((s) => s.code === value)
    setStatus(left <= 0 ? "locked" : fromOlder ? "old" : "wrong")
    shake()
    setCode("")
    if (left > 0) focusFirstSlot()
  }

  async function resend(to = email) {
    setSending(true)
    await (onResend ? onResend(to) : wait(700))
    const now = Date.now()
    const minutes = clock.first ? Math.floor((now - clock.first) / 60_000) : 0
    setSending(false)
    setCode("")
    setStatus("idle")
    setAttemptsLeft(maxAttempts)
    setClock((c) => ({ first: c.first ?? now, sent: now, now }))
    setCopied(false)
    setSent((list) => [...list, { code: nextCode(list[list.length - 1].code, length), at: addMinutes(sentAt, Math.max(minutes, 1)), to }])
    setNotice(`We sent a new code to ${to}. Earlier codes no longer work.`)
    focusFirstSlot()
  }

  async function submitNewEmail(event: React.FormEvent) {
    event.preventDefault()
    const value = draftEmail.trim().toLowerCase()
    if (!value || !EMAIL_PATTERN.test(value)) {
      setDraftError(
        value ? "That doesn't look like an email address. Check for a missing @ or domain." : "Enter the email to send the code to."
      )
      emailInputRef.current?.focus()
      return
    }
    setEmail(value)
    await resend(value)
    setMode("code")
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(latest.code)
    } catch {
      // Clipboard can be blocked; the code is still on screen to type.
    }
    setCopied(true)
  }

  function startOver() {
    setMode("code")
    setCode("")
    setStatus("idle")
    setAttemptsLeft(maxAttempts)
    setNotice(null)
    setClock((c) => ({ ...c, sent: c.now }))
    setSent([{ code: demoCode, at: sentAt, to: initialEmail }])
    setEmail(initialEmail)
  }

  const mm = Math.floor(secondsLeft / 60)
  const ss = String(secondsLeft % 60).padStart(2, "0")
  const invalid = shownStatus === "wrong" || shownStatus === "old" || shownStatus === "locked"
  const half = Math.ceil(length / 2)
  const tries = `${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left`

  const message =
    shownStatus === "wrong"
      ? `That code doesn't match. Check the newest email from Recto, sent at ${latest.at}. ${tries}.`
      : shownStatus === "old"
        ? `That's the code from an earlier email. Use the newest one, sent at ${latest.at}. ${tries}.`
        : shownStatus === "expired"
          ? `This code expired at ${expiresAt}. Send a new one; it takes a few seconds.`
          : shownStatus === "locked"
            ? "Too many wrong codes, so this one stopped working. Send a new code to try again."
            : shownStatus === "checking"
              ? "Checking the code…"
              : shownStatus === "right"
                ? "That's the one. Signing you in…"
                : notice

  const needsNewCode = shownStatus === "locked" || shownStatus === "expired"

  const heading = (text: string, extra?: string) => (
    <h2
      ref={headingRef}
      tabIndex={-1}
      id={titleId}
      data-slot="page-title"
      className={cn("m-0 text-[28px] leading-[34px] font-semibold tracking-[-0.025em] text-balance outline-none", extra)}
    >
      {text}
    </h2>
  )

  const emailProps = {
    sent,
    email,
    workspace,
    device,
    expiresAt,
    expired: shownStatus === "expired" || (expired && mode !== "verified"),
    used: mode === "verified",
    copied,
    onCopy: copyCode,
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "[--hui-density-control-height:40px] grid min-h-svh w-full grid-cols-[minmax(0,1fr)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]",
        className
      )}
    >
      {/* Form column */}
      <div className="flex min-h-svh flex-col px-5 pt-5 pb-5 sm:px-10 sm:pt-7 sm:pb-7">
        <header className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2">
            <RectoMark className="size-5" />
            <span className="text-[15px] leading-none font-semibold tracking-[-0.02em]">Recto</span>
          </span>
          {mode !== "verified" ? (
            <a href="#top" className={cn(TEXT_LINK, "text-[13px] font-medium")}>
              Back to sign in
            </a>
          ) : null}
        </header>

        <div className="flex flex-1 flex-col justify-center py-8">
          <div className="mx-auto w-full max-w-[23rem]">
            {/* Phones: the email arrives as a notification above the form. */}
            {showInboxPreview && mode === "code" ? (
              <div className="mb-7 lg:hidden">
                <Notification {...emailProps} />
              </div>
            ) : null}

            {mode === "verified" ? (
              <div>
                <span className="flex size-9 items-center justify-center rounded-full bg-[var(--wash)] text-[var(--good)]">
                  <CheckIcon aria-hidden="true" className="size-4.5" />
                </span>
                {heading("You're signed in", "mt-5")}
                <p role="status" className={cn("mt-2 mb-0 text-[14px] leading-[22px]", SECONDARY)}>
                  <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">{email}</span> is confirmed.
                  This {device.browser} on {device.system} stays signed in to {workspace} for 30 days.
                </p>
                <div className="mt-7 flex gap-2">
                  <Button>Continue to {workspace}</Button>
                  <Button variant="ghost" onClick={startOver}>
                    Start over
                  </Button>
                </div>
              </div>
            ) : mode === "change-email" ? (
              <form noValidate onSubmit={submitNewEmail}>
                <Button variant="link" size="sm" className="-ms-2.5 mb-5" onClick={() => setMode("code")}>
                  <ArrowLeftIcon aria-hidden="true" />
                  Back to the code
                </Button>
                {heading("Use a different email")}
                <p className={cn("mt-2 mb-0 text-[14px] leading-[22px]", SECONDARY)}>
                  We&apos;ll send a new code there. The one sent to {email} stops working.
                </p>
                <div className="mt-7 flex flex-col gap-2">
                  <Label htmlFor={emailFieldId}>Email</Label>
                  <Input
                    ref={emailInputRef}
                    id={emailFieldId}
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={draftEmail}
                    onChange={(e) => {
                      setDraftEmail(e.target.value)
                      setDraftError(null)
                    }}
                    aria-invalid={draftError ? true : undefined}
                    aria-describedby={draftError ? emailErrorId : undefined}
                  />
                  <div aria-live="polite" className="empty:hidden">
                    {draftError ? (
                      <p id={emailErrorId} className="m-0 flex gap-2 text-[13px] leading-[18px] text-[var(--problem)]">
                        <CircleAlertIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
                        {draftError}
                      </p>
                    ) : null}
                  </div>
                </div>
                <Button type="submit" className="mt-4 w-full" disabled={sending}>
                  {sending ? <Spinner decorative /> : null}
                  {sending ? "Sending…" : "Send code"}
                </Button>
              </form>
            ) : (
              <>
                {heading("Check your email")}
                <p className={cn("mt-2 mb-0 text-[14px] leading-[22px]", SECONDARY)}>
                  Enter the {length}-digit code we sent to{" "}
                  <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">{email}</span>. It works once,
                  until {expiresAt}.
                </p>

                <div className="mt-7 flex flex-col gap-3">
                  <label htmlFor={fieldId} className="sr-only">
                    Verification code
                  </label>
                  <div
                    ref={groupRef}
                    className={cn(
                      shownStatus === "right" &&
                        "[&_[data-slot=otp-field-input]]:border-[var(--good)] [&_[data-slot=otp-field-input]]:text-[var(--good)]"
                    )}
                  >
                    <OTPField
                      id={fieldId}
                      length={length}
                      size="lg"
                      value={code}
                      disabled={status === "checking" || status === "right" || needsNewCode}
                      onValueChange={(value) => {
                        setCode(value)
                        if (status === "wrong" || status === "old") setStatus("idle")
                      }}
                      onValueComplete={(value) => void verify(value)}
                      className="w-full justify-between gap-2"
                    >
                      <>
                        {Array.from({ length: half }, (_, i) => (
                          <OTPFieldInput
                            key={i}
                            aria-label={i === 0 ? undefined : `Digit ${i + 1} of ${length}`}
                            aria-invalid={invalid || undefined}
                            aria-describedby={messageId}
                            className="h-[52px] w-[46px] rounded-[10px] text-[22px] font-medium sm:w-[50px]"
                          />
                        ))}
                      </>
                      <OTPFieldSeparator />
                      <>
                        {Array.from({ length: length - half }, (_, i) => (
                          <OTPFieldInput
                            key={i}
                            aria-label={`Digit ${half + i + 1} of ${length}`}
                            aria-invalid={invalid || undefined}
                            aria-describedby={messageId}
                            className="h-[52px] w-[46px] rounded-[10px] text-[22px] font-medium sm:w-[50px]"
                          />
                        ))}
                      </>
                    </OTPField>
                  </div>
                  <p
                    id={messageId}
                    aria-live="polite"
                    className={cn(
                      "m-0 flex min-h-[36px] items-start gap-2 text-[13px] leading-[18px]",
                      invalid
                        ? "text-[var(--problem)]"
                        : shownStatus === "expired"
                          ? "text-[var(--caution)]"
                          : shownStatus === "right"
                            ? "text-[var(--good)]"
                            : SECONDARY
                    )}
                  >
                    {shownStatus === "checking" ? <Spinner decorative size="sm" className="mt-px" /> : null}
                    {shownStatus === "expired" ? (
                      <ClockIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
                    ) : invalid ? (
                      <CircleAlertIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
                    ) : shownStatus === "right" ? (
                      <CheckIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
                    ) : null}
                    <span>{message ?? "Paste the whole code, or type it. It checks itself."}</span>
                  </p>
                </div>

                {needsNewCode ? (
                  <Button className="mt-4 w-full" disabled={sending} onClick={() => resend()}>
                    {sending ? <Spinner decorative /> : null}
                    {sending ? "Sending…" : "Send a new code"}
                  </Button>
                ) : null}

                <div className={cn("mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]", SECONDARY)}>
                  {!needsNewCode ? (
                    <span className="flex items-center gap-1.5">
                      Didn&apos;t get it?
                      {secondsLeft > 0 || sending ? (
                        <span className="tabular-nums" aria-live="off">
                          {sending ? "Sending…" : `Resend in ${mm}:${ss}`}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => resend()}
                          className={cn(TEXT_LINK, "font-medium text-[var(--hui-color-foreground-base-primary)] underline")}
                        >
                          Resend code
                        </button>
                      )}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setDraftEmail("")
                      setDraftError(null)
                      setMode("change-email")
                    }}
                    className={cn(TEXT_LINK, "underline")}
                  >
                    Use a different email
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <footer className={cn("flex flex-wrap gap-x-4 gap-y-1 text-[13px]", SECONDARY)}>
          <span>harrow.recto.app</span>
          <a className={TEXT_LINK} href="#top">
            Privacy
          </a>
          <a className={TEXT_LINK} href="#top">
            Terms
          </a>
          <a className={TEXT_LINK} href="#top">
            Help
          </a>
        </footer>
      </div>

      {/* The email as it lands, and the sign-in it confirms. */}
      <aside
        aria-label="The email we sent"
        className="relative m-2 hidden min-h-0 items-center justify-center overflow-hidden rounded-[20px] bg-[var(--panel)] p-10 lg:flex"
      >
        <div className="flex w-full max-w-[440px] flex-col gap-5">
          {showInboxPreview ? <EmailStack {...emailProps} /> : null}
          <SessionRow device={device} at={latest.at} status={mode === "verified" ? "right" : shownStatus} />
        </div>
      </aside>
    </section>
  )
}

/* -------------------------------------------------------------- Pieces */

interface EmailViewProps {
  sent: SentCode[]
  email: string
  workspace: string
  device: SignInDevice
  expiresAt: string
  expired: boolean
  used: boolean
  copied: boolean
  onCopy: () => void
}

/** The newest email in full, with earlier ones tucked behind it. */
function EmailStack({ sent, email, workspace, device, expiresAt, expired, used, copied, onCopy }: EmailViewProps) {
  const latest = sent[sent.length - 1]
  const earlier = sent.length - 1
  return (
    <div className="relative">
      {/* Earlier emails, as edges behind the newest. */}
      {earlier >= 2 ? (
        <span aria-hidden="true" className="absolute inset-x-8 -bottom-4 h-10 rounded-[16px] bg-[var(--under-2)] shadow-[var(--card)]" />
      ) : null}
      {earlier >= 1 ? (
        <span aria-hidden="true" className="absolute inset-x-4 -bottom-2 h-10 rounded-[17px] bg-[var(--under)] shadow-[var(--card)]" />
      ) : null}

      <article
        key={sent.length}
        aria-label={`Email from Recto, ${latest.at}`}
        className="relative rounded-[18px] bg-[var(--glimpse)] p-6 shadow-[var(--card)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-500"
      >
        <header className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--tile)] text-[var(--tile-ink)]">
            <RectoMark className="size-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] leading-5 font-medium">Recto</span>
            <span className="block truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
              signin@recto.app to {email}
            </span>
          </span>
          <span className="shrink-0 self-start text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
            {latest.at}
          </span>
        </header>

        <p className="mt-5 mb-0 text-[16px] leading-6 font-semibold tracking-[-0.01em]">
          <span className="tabular-nums">{spaced(latest.code)}</span> is your Recto code
        </p>
        <p className="mt-1.5 mb-0 text-[14px] leading-[21px] text-[var(--hui-color-foreground-base-secondary)]">
          Enter it to sign in to {workspace}. It works once, until {expiresAt}.
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-[12px] bg-[var(--band)] py-3 ps-4 pe-2">
          <span
            className={cn(
              "text-[26px] leading-8 font-semibold tracking-[0.14em] tabular-nums",
              (expired || used) && "text-[var(--hui-color-foreground-base-secondary)] line-through decoration-1"
            )}
          >
            {spaced(latest.code)}
          </span>
          {used ? (
            <span className="flex items-center gap-1.5 pe-2 text-[13px] text-[var(--good)]">
              <CheckIcon aria-hidden="true" className="size-4" />
              Used
            </span>
          ) : expired ? (
            <span className="flex items-center gap-1.5 pe-2 text-[13px] text-[var(--caution)]">
              <ClockIcon aria-hidden="true" className="size-4" />
              Expired at {expiresAt}
            </span>
          ) : (
            <Button size="sm" variant="ghost" onClick={onCopy} aria-label={copied ? "Code copied" : "Copy code"}>
              {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          )}
        </div>

        <p className="mt-4 mb-0 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          Asked for from {device.browser} on {device.system}, near {device.place}. Didn&apos;t ask? Ignore this email.
          Nobody gets in without the code.
        </p>
        {earlier ? (
          <p className="mt-3 mb-0 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
            Replaces {earlier === 1 ? "the code" : `${earlier} codes`} sent earlier, which no longer{" "}
            {earlier === 1 ? "works" : "work"}.
          </p>
        ) : null}
      </article>
    </div>
  )
}

/** Phones: the same email, as the notification it arrives as. */
function Notification({ sent, workspace, device, expired, copied, onCopy }: EmailViewProps) {
  const latest = sent[sent.length - 1]
  return (
    <article
      key={sent.length}
      aria-label={`Email from Recto, ${latest.at}`}
      className="flex items-center gap-3 rounded-[16px] bg-[var(--wash)] py-3 ps-3 pe-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-500"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--tile)] text-[var(--tile-ink)]">
        <RectoMark className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex justify-between gap-2 text-[13px] leading-[18px]">
          <span className="truncate font-medium">
            <span className={cn("tabular-nums", expired && "line-through")}>{spaced(latest.code)}</span> is your Recto code
          </span>
          <span className="shrink-0 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{latest.at}</span>
        </span>
        <span className="block truncate text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
          {workspace} · {device.browser}, {device.place.split(",")[0]}
        </span>
      </span>
      {!expired ? (
        <Button size="icon-sm" variant="ghost" onClick={onCopy} aria-label={copied ? "Code copied" : "Copy code"}>
          {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
        </Button>
      ) : null}
    </article>
  )
}

/** The sign-in this code confirms: which device, from where, and how it stands. */
function SessionRow({
  device,
  at,
  status,
}: {
  device: SignInDevice
  at: string
  status: Status
}) {
  const state =
    status === "right"
      ? { text: "Signed in", tone: "text-[var(--good)]", icon: <CheckIcon aria-hidden="true" className="size-3.5" /> }
      : status === "checking"
        ? { text: "Checking", tone: "text-[var(--hui-color-foreground-base-secondary)]", icon: <Spinner decorative size="sm" /> }
        : status === "expired" || status === "locked"
          ? { text: "Needs a new code", tone: "text-[var(--caution)]", icon: <ClockIcon aria-hidden="true" className="size-3.5" /> }
          : {
              text: "Waiting for the code",
              tone: "text-[var(--hui-color-foreground-base-secondary)]",
              icon: (
                <span aria-hidden="true" className="size-3 rounded-full border-[1.5px] border-dashed border-current" />
              ),
            }
  return (
    <div className="flex items-center gap-3 px-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--glimpse)] text-[var(--hui-color-foreground-base-secondary)] shadow-[var(--card)]">
        <LaptopIcon aria-hidden="true" className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] leading-5 font-medium">
          Signing in on {device.browser}, {device.place.split(",")[0]}
        </span>
        <span className="block truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          {device.system} · code asked for at {at}
        </span>
      </span>
      <span role="status" className={cn("flex shrink-0 items-center gap-1.5 text-[13px]", state.tone)}>
        {state.icon}
        {state.text}
      </span>
    </div>
  )
}

export type { AuthVerifyCodeProps, SignInDevice }

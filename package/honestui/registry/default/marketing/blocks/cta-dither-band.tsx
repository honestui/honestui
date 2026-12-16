"use client"

import * as React from "react"
import {
  ArrowRight,
  CircleCheck as CheckIcon,
  Loader as LoaderIcon,
  Mail,
  PauseFilled,
  PlayFilled,
} from "honestui/icons"
import { DitherShader } from "honestui/shaders"

import { cn } from "@/lib/utils"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"

interface CtaDitherBandProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The label above the email field. */
  fieldLabel?: string
  placeholder?: string
  submitLabel?: string
  /** Shown in place of the form once it sends. `{email}` is replaced with the address. */
  successMessage?: string
  /** Optional next step after a successful submission. */
  successAction?: MarketingLink
  /** Send the address. Throw to show an error under the field. */
  onSubmit?: (email: string) => Promise<void> | void
  /** The dots. Any CSS color, theme tokens included. */
  color?: string
  /** The ground under the dots. Dark in the light theme, raised in the dark theme. */
  background?: string
  /**
   * The address a new workspace gets, after the company name. As the visitor
   * types, the field shows the one their email would claim. Pass null to
   * leave it out.
   */
  workspaceDomain?: string | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Personal mail services, which cannot name a team. */
const PERSONAL = /^(gmail|googlemail|outlook|hotmail|live|icloud|me|yahoo|proton|protonmail|aol|gmx|hey)\./i

/** The workspace an address would claim: the company part of its domain. */
function workspaceFor(email: string) {
  if (!EMAIL.test(email)) return null
  const domain = email.split("@")[1].toLowerCase()
  if (PERSONAL.test(domain)) return "personal"
  const parts = domain.split(".")
  // A display suggestion, never a check on whether a domain is available.
  const compound =
    parts.length >= 3 && parts.at(-1)?.length === 2 && /^(ac|co|com|edu|gov|net|org)$/.test(parts.at(-2) ?? "")
  const name = parts
    .at(compound ? -3 : -2)
    ?.replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "")
  return name || null
}

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () => new Promise<void>((resolve) => setTimeout(resolve, 700))

const reducedMotion = {
  subscribe(onChange: () => void) {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
}

/** The dither reads plain `rgb()` colors, so theme tokens are resolved here. */
function resolveColor(host: HTMLElement, value: string) {
  const probe = document.createElement("span")
  probe.style.color = value
  probe.style.display = "none"
  host.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return "rgb(0, 0, 0)"
  context.fillStyle = computed
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}

function useResolvedTones(ref: React.RefObject<HTMLElement | null>, ink: string, ground: string) {
  const [tones, setTones] = React.useState<{ ink: string; ground: string } | null>(null)
  React.useLayoutEffect(() => {
    const host = ref.current
    if (!host) return
    const update = () => {
      const next = { ink: resolveColor(host, ink), ground: resolveColor(host, ground) }
      setTones((current) => (current?.ink === next.ink && current.ground === next.ground ? current : next))
    }
    update()
    // Follow theme changes on the root element.
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "style"],
    })
    return () => observer.disconnect()
  }, [ref, ink, ground])
  return tones
}

/** A duotone wave frames a single signup field. */
export function CtaDitherBand({
  title = "Your first sign-off.",
  description = "Start with your work email. Keep up to ten documents active for free.",
  fieldLabel = "Work email",
  placeholder = "you@company.com",
  submitLabel = "Start free",
  onSubmit,
  successMessage = onSubmit ? "Check your inbox at {email}." : "Workspace preview for {email}",
  successAction,
  color = "#668bff",
  background = "#080c18",
  workspaceDomain = "recto.app",
  id,
  className,
}: CtaDitherBandProps) {
  const titleId = React.useId()
  const reduce = React.useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => true)
  const bandRef = React.useRef<HTMLDivElement>(null)
  const tones = useResolvedTones(bandRef, color, background)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle")
  const [error, setError] = React.useState<string | null>(null)
  const [sentTo, setSentTo] = React.useState("")
  const [typed, setTyped] = React.useState("")
  const claim = workspaceFor(typed)
  const [paused, setPaused] = React.useState(false)
  const [visible, setVisible] = React.useState(false)
  const playing = !reduce && !paused && visible
  const confirmation = React.useRef<HTMLParagraphElement>(null)

  React.useEffect(() => {
    if (status === "sent") confirmation.current?.focus()
  }, [status])
  React.useEffect(() => {
    const panel = bandRef.current
    if (!panel) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(panel)
    return () => observer.disconnect()
  }, [])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "sending") return
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim()
    const problem = !email
      ? "Add your work email."
      : !EMAIL.test(email)
        ? "Check the address. It needs an @ and a domain."
        : null
    setError(problem)
    if (problem) {
      inputRef.current?.focus()
      return
    }
    setStatus("sending")
    try {
      await (onSubmit ?? pretendToSend)(email)
      setSentTo(email)
      setStatus("sent")
    } catch {
      setStatus("idle")
      setError("That did not send. Try again in a moment.")
    }
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <div
        ref={bandRef}
        data-theme="dark"
        data-mkt-surface="inverse"
        className="relative isolate overflow-hidden bg-(--band-ground) text-white"
        style={{ "--band-ground": background } as React.CSSProperties}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-52 mask-[radial-gradient(ellipse_110%_115%_at_50%_-12%,transparent_48%,#000_95%)] sm:h-[min(66%,27rem)]"
        >
          {tones && (
            <DitherShader
              sourceMode="waves"
              className="absolute! inset-0 size-full"
              colorMode="duotone"
              primaryColor={tones.ground}
              secondaryColor={tones.ink}
              waveColor="#dae5ff"
              gridSize={5}
              threshold={0.04}
              waveFrequency={2.45}
              waveAmplitude={0.32}
              waveSpeed={0.035}
              animated={playing}
              enableMouseInteraction={playing}
              mouseRadius={0.42}
            />
          )}
        </div>
        <MarketingContainer className="pointer-events-none flex flex-col items-center pt-[clamp(4rem,2.75rem+5vw,8rem)] pb-[clamp(9rem,4rem+13vw,16rem)]">
          <MarketingHeading
            id={titleId}
            size="hero"
            className="pointer-events-auto max-w-[18ch] text-center text-balance text-white!"
          >
            {title}
          </MarketingHeading>
          {description && (
            <p className="mkt-lead pointer-events-auto mt-5 max-w-[30rem] text-center text-balance text-[#c9cfdf]!">
              {description}
            </p>
          )}

          <div className="mkt-form pointer-events-auto mt-8 grid min-h-28 w-full max-w-[30rem]">
            {status === "sent" ? (
              <div className="mkt-swap text-center">
                <p
                  role="status"
                  tabIndex={-1}
                  ref={confirmation}
                  className="m-0 grid justify-items-center gap-2 text-[1.0625rem] font-medium text-pretty outline-none [overflow-wrap:anywhere]"
                >
                  <CheckIcon aria-hidden="true" className="size-7 text-[#9bbaff]" strokeWidth={1.75} />
                  {successMessage.replace("{email}", () => sentTo)}
                </p>
                {!onSubmit && (
                  <p className="mt-2 text-sm text-[#c5cddb]">No account was created or email sent.</p>
                )}
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {successAction && (
                    <Button
                      size="lg"
                      render={
                        <a
                          href={successAction.href}
                          target={successAction.external ? "_blank" : undefined}
                          rel={successAction.external ? "noopener noreferrer" : undefined}
                        />
                      }
                    >
                      {successAction.label}
                      <ArrowRight aria-hidden="true" strokeWidth={1.75} />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setStatus("idle")
                      setTyped("")
                      setSentTo("")
                      requestAnimationFrame(() => inputRef.current?.focus())
                    }}
                  >
                    Use another email
                  </Button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={handleSubmit} aria-busy={status === "sending"}>
                <Field name="email" invalid={Boolean(error)} className="gap-3.5">
                  <FieldLabel className="sr-only">{fieldLabel}</FieldLabel>
                  <div className="flex flex-col gap-2 rounded-[23px] border border-white/25 bg-[#191e2b] p-1.5 transition-colors focus-within:border-[#9db5ff] sm:flex-row sm:items-center sm:rounded-full">
                    <div className="flex flex-1 items-center gap-2.5 ps-3">
                      <Mail aria-hidden="true" className="size-5 shrink-0 text-[#bfc8db]" strokeWidth={1.6} />
                      <Input
                        ref={inputRef}
                        name="email"
                        size="lg"
                        type="email"
                        required
                        autoComplete="email"
                        readOnly={status === "sending"}
                        placeholder={placeholder}
                        onChange={(event) => {
                          setTyped(event.currentTarget.value.trim())
                          if (error) setError(null)
                        }}
                        className="h-12 min-w-0 flex-1 border-none! bg-transparent! p-0! text-base text-white shadow-none! outline-none! placeholder:text-[#abb4cc] focus-visible:ring-0!"
                      />
                    </div>
                    <Button
                      type="submit"
                      size="lg"
                      aria-disabled={status === "sending" || undefined}
                      className="relative min-h-12 w-full shrink-0 rounded-[17px] px-5 text-[0.9375rem] aria-disabled:cursor-progress sm:w-auto sm:rounded-full"
                    >
                      <span className={cn("flex items-center gap-2", status === "sending" && "opacity-0")}>
                        {submitLabel}
                        <ArrowRight aria-hidden="true" strokeWidth={1.8} />
                      </span>
                      {status === "sending" && (
                        <span className="absolute inset-0 inline-flex items-center justify-center">
                          <LoaderIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
                          <span className="sr-only">Sending</span>
                        </span>
                      )}
                    </Button>
                  </div>
                  <FieldError match={Boolean(error)} className="text-center text-sm text-[#ffa8a3]!">
                    {error}
                  </FieldError>
                  {!error && (
                    <p
                      aria-live="polite"
                      className="m-0 min-h-5 text-center text-sm leading-5 text-pretty text-[#c3cce0] [overflow-wrap:anywhere]"
                    >
                      {workspaceDomain && claim && claim !== "personal" ? (
                        <>
                          Workspace preview ·{" "}
                          <span className="font-medium text-white">
                            {claim}.{workspaceDomain}
                          </span>
                        </>
                      ) : workspaceDomain && claim === "personal" ? (
                        "Use a company email to preview your team’s address."
                      ) : onSubmit ? (
                        "No credit card required."
                      ) : (
                        "Preview only. Your email stays on this page."
                      )}
                    </p>
                  )}
                </Field>
              </form>
            )}
          </div>
        </MarketingContainer>
        {!reduce && (
          <Button
            variant="outline"
            size="icon-lg"
            className="absolute end-5 bottom-5 rounded-full bg-[#111625]! text-white sm:end-8 sm:bottom-8"
            aria-label={paused ? "Play waves" : "Pause waves"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <PlayFilled aria-hidden="true" /> : <PauseFilled aria-hidden="true" />}
          </Button>
        )}
      </div>
    </MarketingSection>
  )
}

export type { CtaDitherBandProps }

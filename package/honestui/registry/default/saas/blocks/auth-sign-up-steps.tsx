"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  Building2,
  UserRound,
  Plus as PlusIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { AccessLayout, ACCESS_TITLE, PaperStack } from "@/registry/default/blocks/components/saas-access"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import { Spinner } from "@/registry/default/ui/spinner"

/* --------------------------------------------------------------- Types */

type MarkColor = "neutral" | "iris" | "cyan" | "grass" | "gold" | "pink"
type AvatarColor = MarkColor | "indigo" | "orange" | "mint" | "sky" | "purple"

interface SignUpValues {
  name: string
  email: string
  password: string
  workspace: string
  address: string
  /** The tint of the workspace's initials mark. */
  color: MarkColor
  invites: string[]
}

interface Person {
  name: string
  color: AvatarColor
}

interface AuthSignUpStepsProps {
  /** Product name shown beside the mark. */
  productName?: string
  /** The domain workspace addresses live under. */
  domain?: string
  /** Starting values, e.g. from an invite link. */
  defaultValues?: Partial<SignUpValues>
  /** Addresses already in use. Used by the default availability check. */
  takenAddresses?: string[]
  /** Resolve true when an address is free. The default checks `takenAddresses`. */
  checkAddress?: (address: string) => boolean | Promise<boolean>
  /** Known people, so invited emails show the right name and tint on the preview. */
  people?: Person[]
  /** Called with everything once the last step is done. Invites is empty when skipped. */
  onComplete?: (values: SignUpValues) => void | Promise<void>
  workspaceHref?: string
  termsHref?: string
  privacyHref?: string
  /** Where "Sign in" goes. */
  signInHref?: string
  className?: string
}

/* ---------------------------------------------------------------- Data */

const STEPS = [
  { id: "you", title: "You" },
  { id: "workspace", title: "Workspace" },
  { id: "invite", title: "Approvers" },
] as const

const COLORS: { value: MarkColor; label: string }[] = [
  { value: "iris", label: "Iris" },
  { value: "cyan", label: "Cyan" },
  { value: "grass", label: "Green" },
  { value: "gold", label: "Gold" },
  { value: "pink", label: "Pink" },
  { value: "neutral", label: "Gray" },
]

const PEOPLE: Person[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DEFAULT_TAKEN = ["harrow-legal", "recto", "kiln", "tidewater", "osprey", "admin", "app", "www"]
const INVITE_HINTS = ["tomas@harrow.co", "lena@harrow.co", "sam@harrow.co", "priya@harrow.co"]
const SEATS_FREE = 3

/* ------------------------------------------------------------- Helpers */

const SECONDARY = "text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)]"
const TEXT_LINK = cn(
  "rounded-[var(--hui-radius-1)] underline-offset-4 hover:text-[var(--hui-color-foreground-base-primary)] hover:underline",
  FOCUS
)

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const emailProblem = (value: string) =>
  value.includes("@")
    ? "Finish the domain, like name@harrow.co."
    : "Add an @ and a domain, like name@harrow.co."
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const plain = (value: string) => value.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()

function slugify(value: string) {
  return plain(value)
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "")
}

/** Like slugify, but keeps a trailing dash so people can type "harrow-". */
function cleanTyped(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 32)
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ""
  if (words.length === 1) return words[0].slice(0, 2)
  return (words[0][0] + words[1][0]).toUpperCase()
}

/** Who an email belongs to, if we know them: tomas@ → Tomás Aller. */
function personFor(email: string, people: Person[]): Person | null {
  const local = plain(email.split("@")[0] ?? "")
  return people.find((person) => plain(person.name.split(" ")[0]) === local) ?? null
}

/* -------------------------------------------------------------- Pieces */

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="m-0 flex gap-2 text-[13px] leading-[18px] text-[var(--problem)]">
      <CircleAlertIcon aria-hidden="true" className="mt-px size-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

function HintText({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className={cn("m-0 text-[13px] leading-[18px]", SECONDARY)}>
      {children}
    </p>
  )
}

type Availability = "error" | "idle" | "checking" | "available" | "taken" | "short"

/* --------------------------------------------------------------- Block */

export function AuthSignUpSteps({
  productName = "Recto",
  domain = "recto.app",
  defaultValues,
  takenAddresses = DEFAULT_TAKEN,
  checkAddress,
  people = PEOPLE,
  onComplete,
  signInHref,
  workspaceHref,
  termsHref,
  privacyHref,
  className,
}: AuthSignUpStepsProps) {
  const titleId = React.useId()
  const uid = React.useId()
  const id = (name: string) => `${uid}-${name}`

  const empty: SignUpValues = {
    name: "",
    email: "",
    password: "",
    workspace: "",
    address: "",
    color: "iris",
    invites: ["", ""],
  }
  const [step, setStep] = React.useState(0)
  const [done, setDone] = React.useState(false)
  const [values, setValues] = React.useState<SignUpValues>({ ...empty, ...defaultValues })
  // The address follows the name until someone edits it by hand.
  const [addressEdited, setAddressEdited] = React.useState(Boolean(defaultValues?.address))
  const [showPassword, setShowPassword] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [checkAttempt, retryCheck] = React.useReducer((n: number) => n + 1, 0)
  const [checkResult, setCheckResult] = React.useState<{ address: string; free: boolean | null } | null>(null)
  const [submitError, setSubmitError] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [focus, setFocus] = React.useState<string | null>(null)

  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const shownStep = React.useRef(0)
  const formRef = React.useRef<HTMLFormElement>(null)

  const address = addressEdited ? values.address.replace(/-+$/, "") : slugify(values.workspace)

  React.useEffect(() => {
    const current = done ? 3 : step
    if (shownStep.current === current) return
    shownStep.current = current
    headingRef.current?.focus()
  }, [done, step])

  // Debounced availability check. Only the result is state; the rest is derived.
  React.useEffect(() => {
    if (address.length < 3) return
    let cancelled = false
    const timer = setTimeout(async () => {
      const check =
        checkAddress ?? (async (value: string) => (await wait(350), !takenAddresses.includes(value)))
      try {
        const free = await check(address)
        if (!cancelled) setCheckResult({ address, free })
      } catch {
        if (!cancelled) setCheckResult({ address, free: null })
      }
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [address, checkAddress, takenAddresses, checkAttempt])

  const availability: Availability = !address
    ? "idle"
    : address.length < 3
      ? "short"
      : checkResult?.address === address
        ? checkResult.free === null
          ? "error"
          : checkResult.free
            ? "available"
            : "taken"
        : "checking"

  const suggestions = React.useMemo(() => {
    if (availability !== "taken") return []
    const parts = address.split("-").filter(Boolean)
    const options = [parts[0], parts.join(""), `${address}-hq`, `${address}-team`]
    return Array.from(new Set(options))
      .filter((s) => s && s.length >= 3 && s !== address && !takenAddresses.includes(s))
      .slice(0, 3)
  }, [availability, address, takenAddresses])

  function update<K extends keyof SignUpValues>(key: K, value: SignUpValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  function focusFirstError(next: Record<string, string>) {
    const first = Object.keys(next)[0]
    if (!first) return
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLInputElement>(`[data-field="${first}"] input`)?.focus()
    })
  }

  function validate(index: number) {
    const next: Record<string, string> = {}
    if (index === 0) {
      if (!values.name.trim()) next.name = "Enter your name as your team knows it."
      if (!values.email.trim()) next.email = "Enter your work email."
      else if (!EMAIL_PATTERN.test(values.email.trim())) next.email = emailProblem(values.email)
      if (values.password.length < 10)
        next.password = values.password
          ? `Use at least 10 characters. This one has ${values.password.length}.`
          : "Choose a password of at least 10 characters."
    }
    if (index === 1) {
      if (!values.workspace.trim()) next.workspace = "Name the workspace, e.g. your company or team."
      if (!address) next.address = "Choose an address."
      else if (availability === "short") next.address = "Use at least 3 letters or numbers."
      else if (availability === "error") next.address = "Check the address before continuing."
      else if (availability === "checking") next.address = "Still checking this address. Try again in a moment."
      else if (availability === "taken")
        next.address = `${address}.${domain} is taken. Pick a suggestion or edit it.`
    }
    if (index === 2) {
      const seen = new Set<string>()
      values.invites.forEach((invite, i) => {
        const value = invite.trim().toLowerCase()
        if (!value) return
        if (!EMAIL_PATTERN.test(value)) next[`invite-${i}`] = emailProblem(value)
        else if (value === values.email.trim().toLowerCase())
          next[`invite-${i}`] = "That's you. You're already in."
        else if (seen.has(value)) next[`invite-${i}`] = "Already on the list."
        seen.add(value)
      })
    }
    setErrors(next)
    focusFirstError(next)
    return Object.keys(next).length === 0
  }

  async function finish(skip: boolean) {
    if (submitting || (!skip && !validate(2))) return
    setSubmitting(true)
    setSubmitError(false)
    const final = {
      ...values,
      address,
      invites: skip ? [] : values.invites.map((v) => v.trim()).filter(Boolean),
    }
    try {
      if (onComplete) await onComplete(final)
      else await wait(700)
      setValues({ ...final, password: "" })
      setDone(true)
    } catch {
      setSubmitError(true)
    } finally {
      setSubmitting(false)
    }
  }

  function onNext(event: React.FormEvent) {
    event.preventDefault()
    if (step < 2) {
      if (validate(step)) setStep(step + 1)
      return
    }
    void finish(false)
  }

  function reset() {
    setValues(empty)
    setShowPassword(false)
    setCheckResult(null)
    setSubmitError(false)
    setAddressEdited(false)
    setErrors({})
    setStep(0)
    setDone(false)
  }

  const filledInvites = values.invites.filter((v) => v.trim()).length
  const workspaceName = values.workspace.trim()
  const me = values.name.trim()
  const myColor = (people.find((p) => plain(p.name) === plain(me))?.color ?? "neutral") as AvatarColor

  const heading = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1} id={titleId} data-slot="page-title" className={ACCESS_TITLE}>
      {text}
    </h2>
  )
  const lede = (children: React.ReactNode) => (
    <p className={cn("mt-2 mb-0 text-[15px] leading-[23px] text-pretty", SECONDARY)}>{children}</p>
  )

  const addressStatus =
    availability === "error" ? (
      <span role="alert" className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--problem)]">
        Couldn’t check this address.
        <button
          type="button"
          className="cursor-pointer underline underline-offset-2"
          onClick={() => {
            setCheckResult(null)
            retryCheck()
          }}
        >
          Retry
        </button>
      </span>
    ) : availability === "checking" ? (
      <span className={cn("flex items-center gap-2 text-[13px] leading-[18px]", SECONDARY)}>
        <Spinner decorative size="sm" /> Checking {address}.{domain}…
      </span>
    ) : availability === "available" ? (
      <span className="flex items-center gap-2 text-[13px] leading-[18px] text-[var(--good)]">
        <CheckIcon aria-hidden="true" className="size-4" /> {address}.{domain} is free. We&apos;re holding it
        for you.
      </span>
    ) : availability === "short" ? (
      <HintText>Use at least 3 letters or numbers.</HintText>
    ) : availability === "taken" ? (
      <ErrorText id={id("address-taken")}>
        {address}.{domain} belongs to another workspace.
        {suggestions.length ? " These are free:" : " Try another."}
      </ErrorText>
    ) : (
      <HintText>We build it from the name. You can change it later in Settings.</HintText>
    )

  return (
    <AccessLayout
      titleId={titleId}
      product={productName}
      className={className}
      action={
        signInHref && (
          <p className={cn("m-0 text-[13px]", SECONDARY)}>
            <span className="max-sm:hidden">Have an account? </span>
            <a
              href={signInHref}
              className={cn(TEXT_LINK, "font-medium text-[var(--hui-color-foreground-base-primary)]")}
            >
              Sign in
            </a>
          </p>
        )
      }
      footer={
        (termsHref || privacyHref) && (
          <footer className={cn("flex flex-wrap gap-4 text-[13px] leading-[18px]", SECONDARY)}>
            {termsHref && (
              <a href={termsHref} className={cn(TEXT_LINK, "underline")}>
                Terms
              </a>
            )}
            {privacyHref && (
              <a href={privacyHref} className={cn(TEXT_LINK, "underline")}>
                Privacy policy
              </a>
            )}
          </footer>
        )
      }
      previewLabel="Your workspace so far"
      preview={
        <WorkspaceCard
          name={me}
          email={values.email.trim()}
          myColor={myColor}
          workspace={workspaceName}
          address={address}
          domain={domain}
          availability={availability}
          color={values.color}
          invites={values.invites.map((invite) => invite.trim())}
          people={people}
          done={done}
          focus={focus}
        />
      }
    >
      {done ? (
        <div>
          <span className="flex size-9 items-center justify-center rounded-full bg-[var(--wash)] text-[var(--good)]">
            <CheckIcon aria-hidden="true" className="size-4.5" />
          </span>
          <div className="mt-5">{heading(`${workspaceName} is ready`)}</div>
          <p role="status" className={cn("mt-2 mb-0 text-[15px] leading-[23px] text-pretty", SECONDARY)}>
            It lives at{" "}
            <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
              {values.address}.{domain}
            </span>
            .{" "}
            {values.invites.length
              ? `We sent ${values.invites.length === 1 ? "an invite" : `${values.invites.length} invites`}. Track responses in Team.`
              : "You can invite approvers any time from Team."}
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {workspaceHref && <Button render={<a href={workspaceHref} />}>Open {workspaceName}</Button>}
            <Button variant="ghost" onClick={reset}>
              Start over
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Progress rail */}
          <nav aria-label="Sign-up progress" className="mb-8">
            <ol className="m-0 flex list-none items-center justify-between gap-2 p-0">
              {STEPS.map((s, i) => {
                const complete = i < step
                const current = i === step
                return (
                  <li
                    key={s.id}
                    className="flex min-w-0 items-center gap-2 not-last:flex-1 max-[410px]:justify-center max-[410px]:flex-1"
                  >
                    <button
                      type="button"
                      disabled={!complete || submitting}
                      aria-current={current ? "step" : undefined}
                      onClick={() => {
                        setSubmitError(false)
                        setStep(i)
                      }}
                      className={cn(
                        "group flex items-center gap-1.5 rounded-md py-1 text-left max-[410px]:flex-col",
                        FOCUS,
                        complete ? "cursor-pointer" : "cursor-default"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-medium tabular-nums transition-colors",
                          complete && "bg-[var(--band)] text-[var(--accent)] group-hover:underline",
                          current && "bg-[#1c56dc] text-white",
                          !complete &&
                            !current &&
                            "bg-[var(--wash)] text-[var(--hui-color-foreground-base-secondary)]"
                        )}
                      >
                        {complete ? <CheckIcon className="size-3.5" /> : i + 1}
                      </span>
                      <span className={cn("text-[13px] leading-5", current ? "font-medium" : SECONDARY)}>
                        {s.title}
                        <span className="sr-only">
                          {complete ? ", done, go back" : current ? `, step ${i + 1} of 3` : ", not started"}
                        </span>
                      </span>
                    </button>
                    {i < 2 && (
                      <span
                        aria-hidden="true"
                        className="h-px min-w-2 flex-1 bg-[var(--rule)] max-[410px]:hidden"
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          </nav>

          <form
            ref={formRef}
            noValidate
            aria-busy={submitting || undefined}
            onSubmit={onNext}
            onFocus={(event) =>
              setFocus(event.target.closest("[data-field]")?.getAttribute("data-field") ?? null)
            }
            onBlur={() => setFocus(null)}
            className="flex flex-col"
          >
            {step === 0 ? (
              <>
                {heading("Create your account")}
                {lede(`Free for up to ${SEATS_FREE} people. No card needed.`)}
                <div className="mt-7 flex flex-col gap-4">
                  <div className="flex flex-col gap-2" data-field="name">
                    <Label htmlFor={id("name")}>Full name</Label>
                    <Input
                      id={id("name")}
                      autoComplete="name"
                      placeholder="Your full name"
                      value={values.name}
                      onChange={(e) => update("name", e.target.value)}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? id("name-error") : undefined}
                    />
                    {errors.name ? <ErrorText id={id("name-error")}>{errors.name}</ErrorText> : null}
                  </div>
                  <div className="flex flex-col gap-2" data-field="email">
                    <Label htmlFor={id("email")}>Work email</Label>
                    <Input
                      id={id("email")}
                      type="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      value={values.email}
                      onChange={(e) => update("email", e.target.value)}
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? id("email-error") : undefined}
                    />
                    {errors.email ? <ErrorText id={id("email-error")}>{errors.email}</ErrorText> : null}
                  </div>
                  <div className="flex flex-col gap-2" data-field="password">
                    <Label htmlFor={id("password")}>Password</Label>
                    <InputGroup>
                      <InputGroupInput
                        id={id("password")}
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={values.password}
                        onChange={(e) => update("password", e.target.value)}
                        aria-invalid={errors.password ? true : undefined}
                        aria-describedby={id("password-msg")}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          size="icon-xs"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          aria-pressed={showPassword}
                          onClick={() => setShowPassword((v) => !v)}
                        >
                          {showPassword ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {errors.password ? (
                      <ErrorText id={id("password-msg")}>{errors.password}</ErrorText>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="h-[3px] w-14 shrink-0 overflow-hidden rounded-full bg-[var(--hui-color-background-neutral-secondary)]"
                        >
                          <span
                            className={cn(
                              "block h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                              values.password.length >= 10
                                ? "bg-[var(--good)]"
                                : "bg-[var(--hui-color-foreground-base-primary)]"
                            )}
                            style={{ width: `${Math.min(1, values.password.length / 10) * 100}%` }}
                          />
                        </span>
                        <HintText id={id("password-msg")}>
                          {values.password.length === 0 ? (
                            "At least 10 characters."
                          ) : values.password.length >= 10 ? (
                            "Long enough."
                          ) : (
                            <span className="tabular-nums">{10 - values.password.length} more characters.</span>
                          )}
                        </HintText>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : null}

            {step === 1 ? (
              <>
                {heading("Name your workspace")}
                {lede("Usually your company or team. Everyone you invite joins it.")}
                <div className="mt-7 flex flex-col gap-4">
                  <div className="flex flex-col gap-2" data-field="workspace">
                    <Label htmlFor={id("workspace")}>Workspace name</Label>
                    <Input
                      id={id("workspace")}
                      autoComplete="organization"
                      placeholder="Harrow Legal"
                      value={values.workspace}
                      onChange={(e) => update("workspace", e.target.value)}
                      aria-invalid={errors.workspace ? true : undefined}
                      aria-describedby={errors.workspace ? id("workspace-error") : undefined}
                    />
                    {errors.workspace ? (
                      <ErrorText id={id("workspace-error")}>{errors.workspace}</ErrorText>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-2" data-field="address">
                    <Label htmlFor={id("address")}>Address</Label>
                    <InputGroup>
                      <InputGroupInput
                        id={id("address")}
                        spellCheck={false}
                        autoComplete="off"
                        placeholder="your-team"
                        value={addressEdited ? values.address : address}
                        onChange={(e) => {
                          setAddressEdited(true)
                          update("address", cleanTyped(e.target.value))
                        }}
                        aria-invalid={errors.address || availability === "taken" ? true : undefined}
                        aria-describedby={id("address-status")}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupText>.{domain}</InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <div
                      id={id("address-status")}
                      aria-live="polite"
                      className="flex min-h-[18px] flex-col gap-2.5"
                    >
                      {errors.address && availability !== "taken" ? (
                        <ErrorText id={id("address-error")}>{errors.address}</ErrorText>
                      ) : (
                        addressStatus
                      )}
                    </div>
                    {availability === "taken" && suggestions.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {suggestions.map((s) => (
                          <Button
                            key={s}
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAddressEdited(true)
                              update("address", s)
                            }}
                          >
                            {s}.{domain}
                          </Button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[14px] font-medium" id={id("color-label")}>
                      Mark color
                    </span>
                    <RadioGroup
                      aria-labelledby={id("color-label")}
                      className="flex flex-row gap-2"
                      onValueChange={(next) => update("color", next as MarkColor)}
                      value={values.color}
                    >
                      {COLORS.map((color) => (
                        <label
                          key={color.value}
                          className="relative cursor-pointer rounded-full group/swatch has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-4"
                        >
                          <Avatar aria-hidden="true" color={color.value} shape="full" size="3" variant="soft">
                            <AvatarFallback />
                          </Avatar>
                          <CheckIcon
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 m-auto hidden size-4 text-[var(--hui-color-foreground-base-primary)] group-has-data-checked/swatch:block"
                          />
                          <Radio
                            aria-label={color.label}
                            className="absolute inset-0 size-full opacity-0"
                            value={color.value}
                          />
                        </label>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
              </>
            ) : null}

            {step === 2 ? (
              <fieldset disabled={submitting} className="m-0 min-w-0 border-0 p-0">
                {heading("Invite your approvers")}
                {lede(
                  <>
                    They get an email from {me ? me.split(" ")[0] : "you"} with a link to {address}.{domain}. Up
                    to {SEATS_FREE} people are free.
                  </>
                )}
                <div className="mt-7 flex flex-col gap-2.5">
                  {values.invites.map((invite, i) => {
                    const key = `invite-${i}`
                    return (
                      <div key={i} className="flex flex-col gap-2" data-field={key}>
                        <Label htmlFor={id(key)} className="sr-only">
                          Approver email {i + 1}
                        </Label>
                        <div className="flex items-center gap-1.5">
                          <Input
                            id={id(key)}
                            type="email"
                            placeholder={INVITE_HINTS[i] ?? "name@company.com"}
                            value={invite}
                            onChange={(e) => {
                              const next = [...values.invites]
                              next[i] = e.target.value
                              update("invites", next)
                              setErrors((current) => {
                                if (!current[key]) return current
                                const copy = { ...current }
                                delete copy[key]
                                return copy
                              })
                            }}
                            aria-invalid={errors[key] ? true : undefined}
                            aria-describedby={errors[key] ? id(`${key}-error`) : undefined}
                          />
                          {values.invites.length > 1 ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Remove approver email ${i + 1}`}
                              onClick={() => {
                                update(
                                  "invites",
                                  values.invites.filter((_, j) => j !== i)
                                )
                                setErrors({})
                              }}
                            >
                              <XIcon aria-hidden="true" />
                            </Button>
                          ) : null}
                        </div>
                        {errors[key] ? <ErrorText id={id(`${key}-error`)}>{errors[key]}</ErrorText> : null}
                      </div>
                    )
                  })}
                  {values.invites.length < 6 ? (
                    <Button
                      variant="link"
                      size="sm"
                      className="-ms-2.5 self-start"
                      onClick={() => {
                        update("invites", [...values.invites, ""])
                        requestAnimationFrame(() =>
                          document.getElementById(id(`invite-${values.invites.length}`))?.focus()
                        )
                      }}
                    >
                      <PlusIcon aria-hidden="true" />
                      Add another
                    </Button>
                  ) : null}
                </div>
              </fieldset>
            ) : null}

            {submitError && (
              <p role="alert" className="mt-4 text-sm text-[var(--hui-color-foreground-danger-primary)]">
                We couldn’t create the workspace. Your details are still here. Try again.
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {step > 0 ? (
                <Button
                  variant="ghost"
                  className="-ms-3"
                  disabled={submitting}
                  onClick={() => {
                    setSubmitError(false)
                    setStep(step - 1)
                  }}
                >
                  <ArrowLeftIcon aria-hidden="true" />
                  Back
                </Button>
              ) : null}
              <span className="flex-1" />
              {step === 2 ? (
                <Button variant="ghost" disabled={submitting} onClick={() => finish(true)}>
                  Skip for now
                </Button>
              ) : null}
              <Button
                variant="accent"
                type="submit"
                disabled={submitting}
                className={cn(step === 0 && "w-full")}
              >
                {submitting ? <Spinner decorative /> : null}
                {step < 2
                  ? "Continue"
                  : submitting
                    ? "Creating workspace…"
                    : filledInvites
                      ? `Invite ${filledInvites} and finish`
                      : "Finish"}
              </Button>
            </div>
          </form>
        </>
      )}
    </AccessLayout>
  )
}

/** Names, seat usage and the signing order follow edits without exposing the password. */
function WorkspaceCard({
  name,
  email,
  myColor,
  workspace,
  address,
  domain,
  availability,
  color,
  invites,
  people,
  done,
  focus,
}: {
  name: string
  email: string
  myColor: AvatarColor
  workspace: string
  address: string
  domain: string
  availability: Availability
  color: MarkColor
  invites: string[]
  people: Person[]
  done: boolean
  /** The data-field of the input being typed into, if any. */
  focus: string | null
}) {
  const count = invites.filter((invite) => EMAIL_PATTERN.test(invite)).length + 1
  const route = [
    {
      name: name || "You",
      role: "Owner",
      email,
      initials: initials(name),
      color: myColor,
      active: focus === "name" || focus === "email",
    },
    ...invites.map((invite, index) => {
      const known = personFor(invite, people)
      return {
        name: known?.name || invite || `Approver ${String(index + 1).padStart(2, "0")}`,
        role: done ? "Invited" : invite ? "Approver" : "Open seat",
        email: known ? invite : "",
        initials: known ? initials(known.name) : invite.charAt(0).toUpperCase(),
        color: known?.color ?? ("neutral" as const),
        active: focus === `invite-${index}`,
      }
    }),
  ]
  return (
    <PaperStack>
      <div className="flex items-center gap-3.5 border-b border-[var(--rule)] p-6">
        {workspace ? (
          <Avatar color={color} shape="rounded" size="7" aria-hidden="true">
            <AvatarFallback>{initials(workspace)}</AvatarFallback>
          </Avatar>
        ) : (
          <span className="grid size-12 place-items-center rounded-[13px] bg-[var(--band)] text-[var(--accent)]">
            <Building2 aria-hidden="true" className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[21px] leading-7 font-semibold tracking-tight">
            {workspace || "Your workspace"}
          </p>
          <p
            className={cn(
              "flex items-center gap-1.5 text-[14px] leading-5",
              availability === "taken" ? "text-[var(--problem)]" : SECONDARY
            )}
          >
            <span className="truncate">
              {address || "your-team"}.{domain}
            </span>
            {availability === "checking" && <Spinner decorative size="sm" />}
            {availability === "taken" && <XIcon aria-label="Unavailable" className="size-3.5 shrink-0" />}
            {(done || availability === "available") && (
              <CheckIcon aria-label="Confirmed" className="size-4 shrink-0 text-[var(--good)]" />
            )}
          </p>
        </div>
      </div>
      <div className="px-6 pt-5 pb-4">
        <p className="mb-2.5 text-[14px] font-semibold">Approval order</p>
        <ol className="relative m-0 list-none p-0 before:absolute before:inset-y-6 before:left-[17px] before:border-l before:border-dashed before:border-[var(--hui-color-foreground-base-tertiary)]">
          {route.map((member, index) => (
            <li
              key={index}
              className={cn(
                "relative -mx-2.5 flex min-h-16 items-center gap-3 rounded-xl px-2.5 py-2 transition-colors",
                member.active && "bg-[var(--band)]"
              )}
            >
              {member.initials ? (
                <Avatar color={member.color} size="5" aria-hidden="true" className="size-9">
                  <AvatarFallback>{member.initials}</AvatarFallback>
                  <BlockPortrait name={member.name} />
                </Avatar>
              ) : (
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full ring-4 ring-[var(--glimpse)]",
                    index
                      ? "border border-dashed border-[var(--rule)] bg-[var(--wash)]"
                      : "bg-[var(--band)] text-[var(--accent)]"
                  )}
                >
                  {index ? (
                    <PlusIcon aria-hidden="true" className="size-4" />
                  ) : (
                    <UserRound aria-hidden="true" className="size-4.5" />
                  )}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] leading-5 font-medium">{member.name}</p>
                {member.email && (
                  <p className={cn("truncate text-[13px] leading-5", SECONDARY)}>{member.email}</p>
                )}
              </div>
              <span className={cn("shrink-0 text-[13px]", SECONDARY)}>{member.role}</span>
            </li>
          ))}
          <li className="relative flex min-h-16 items-center gap-3 text-[14px] font-medium text-[var(--good)]">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e1f7ed] dark:bg-[#173d30]">
              <CheckIcon aria-hidden="true" className="size-5" />
            </span>
            Ready to sign
          </li>
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--rule)] bg-[var(--wash)] px-6 py-4 text-[13px]">
        <span className="font-medium">{count > SEATS_FREE ? "Team trial" : "Free plan"}</span>
        <div aria-hidden="true" className="ms-auto flex gap-1">
          {Array.from({ length: SEATS_FREE }, (_, i) => (
            <span
              key={i}
              className={cn("h-3 w-1.5 rounded-sm", count > i ? "bg-[var(--accent)]" : "bg-[var(--rule)]")}
            />
          ))}
        </div>
        <span className={count > SEATS_FREE ? "text-[var(--caution)]" : SECONDARY}>
          {count > SEATS_FREE ? `${count} seats · ${SEATS_FREE} free` : `${count} of ${SEATS_FREE} seats used`}
        </span>
      </div>
    </PaperStack>
  )
}

export type { AuthSignUpStepsProps, SignUpValues, MarkColor, Person as SignUpPerson }

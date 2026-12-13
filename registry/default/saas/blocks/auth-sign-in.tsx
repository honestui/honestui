"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  Building2 as Building2Icon,
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Clock as ClockIcon,
  Eye as EyeIcon,
  EyeOff as EyeOffIcon,
  ChevronRight as ChevronRightIcon,
  LockKeyhole as LockIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/default/ui/input-group"
import { Label } from "@/registry/default/ui/label"
import { Spinner } from "@/registry/default/ui/spinner"

/* --------------------------------------------------------------- Types */

type SignInMethod = "password" | "link" | "google" | "microsoft" | "sso"

type AvatarColor = "neutral" | "indigo" | "orange" | "mint" | "sky" | "cyan" | "iris" | "purple" | "pink" | "gold" | "grass"

interface Person {
  name: string
  color: AvatarColor
}

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface WaitingDocument {
  title: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
  /** "you" when it waits on the person signing in, "others" when it waits on someone else, "ready" once everyone approved. */
  on: "you" | "others" | "ready"
  /** Approvers in signing order. Names are matched against `people` for their tint. */
  approvals: { name: string; state: ApprovalState }[]
  /** The status line, e.g. "Waiting on you since Friday". */
  note: string
  /** Due date as shown, e.g. "9 Dec" or "Tomorrow". */
  due: string
  /** Days past due. Shown first in the caution color. */
  late?: number
}

interface SsoConnection {
  domain: string
  /** The identity provider people are sent to, e.g. Okta. */
  provider: string
}

interface AuthSignInProps {
  /** Product name shown beside the mark. */
  productName?: string
  /** The workspace this sign-in page belongs to. */
  workspace?: string
  /** The workspace address, shown on the workspace preview. */
  workspaceAddress?: string
  /** Optional date in the preview's corner, e.g. "Monday 7 December". Off by default. */
  dateLabel?: string
  /** Emails that have an account. Anything else is offered sign-up. */
  accounts?: string[]
  /**
   * Accounts that signed in on this device before, offered as one-click rows under the form.
   * Hovering one points the workspace preview at that person. Pass an empty array to hide them.
   */
  recentAccounts?: string[]
  /** Domains with single sign-on set up, and where each one sends people. */
  ssoConnections?: SsoConnection[]
  /** Wrong passwords allowed before sign-in locks for 15 minutes. */
  maxAttempts?: number
  /** People in the workspace, with the tint of their initials. */
  people?: Person[]
  /**
   * What waits behind sign-in, drawn as a quiet preview of the workspace.
   * Titles stay hidden until someone signs in. Pass null to hide the preview.
   */
  documents?: WaitingDocument[] | null
  /** Check a password. Resolve true to sign in. The default accepts "recto". */
  onSubmit?: (values: { email: string; password: string }) => boolean | Promise<boolean>
  /** Called after any successful sign-in, with how it happened. */
  onSignedIn?: (method: SignInMethod, email: string) => void
  /** Optional destination for the next step after success. */
  workspaceHref?: string
  /** Called when someone without an account chooses to create one. */
  onSignUp?: (email: string) => void
  signUpHref?: string
  privacyHref?: string
  termsHref?: string
  helpHref?: string
  className?: string
}

/* ---------------------------------------------------------------- Data */

const PEOPLE: Person[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DEFAULT_ACCOUNTS = [
  "ines@harrow.co",
  "tomas@harrow.co",
  "priya@harrow.co",
  "jonas@harrow.co",
  "mara@harrow.co",
  "lena@harrow.co",
  "sam@harrow.co",
]

const DOCUMENTS: WaitingDocument[] = [
  {
    title: "Alder & Co lease",
    kind: "LSE",
    on: "you",
    approvals: [
      { name: "Tomás Aller", state: "approved" },
      { name: "Ines Duarte", state: "waiting" },
    ],
    note: "Since 30 Nov, after Tomás approved",
    due: "2 Dec",
    late: 5,
  },
  {
    title: "Tidewater renewal 2027",
    kind: "RNW",
    on: "you",
    approvals: [
      { name: "Tomás Aller", state: "approved" },
      { name: "Ines Duarte", state: "waiting" },
    ],
    note: "Since Friday",
    due: "9 Dec",
  },
  {
    title: "Q4 pricing policy",
    kind: "POL",
    on: "you",
    approvals: [
      { name: "Sam Okafor", state: "approved" },
      { name: "Ines Duarte", state: "waiting" },
      { name: "Mara Osei", state: "queued" },
    ],
    note: "Since Wednesday, then Mara",
    due: "15 Dec",
  },
  {
    title: "Kiln data processing addendum",
    kind: "DPA",
    on: "others",
    approvals: [
      { name: "Priya Nair", state: "approved" },
      { name: "Lena Fischer", state: "changes" },
    ],
    note: "Lena asked for changes to clause 7",
    due: "4 Dec",
    late: 3,
  },
  {
    title: "Sundial security review",
    kind: "SEC",
    on: "others",
    approvals: [
      { name: "Lena Fischer", state: "approved" },
      { name: "Priya Nair", state: "changes" },
    ],
    note: "Priya flagged two open findings",
    due: "Tomorrow",
  },
  {
    title: "Harrow MSA v4",
    kind: "MSA",
    on: "others",
    approvals: [
      { name: "Lena Fischer", state: "approved" },
      { name: "Tomás Aller", state: "waiting" },
      { name: "Sam Okafor", state: "queued" },
    ],
    note: "Waiting on Tomás since Thursday",
    due: "11 Dec",
  },
  {
    title: "Osprey Rail statement of work",
    kind: "SOW",
    on: "ready",
    approvals: [
      { name: "Tomás Aller", state: "approved" },
      { name: "Lena Fischer", state: "approved" },
      { name: "Ines Duarte", state: "approved" },
    ],
    note: "All 3 approved · ready to send for signature",
    due: "10 Dec",
  },
  {
    title: "Osprey Rail NDA",
    kind: "NDA",
    on: "ready",
    approvals: [
      { name: "Lena Fischer", state: "approved" },
      { name: "Sam Okafor", state: "approved" },
    ],
    note: "All 2 approved · ready to send for signature",
    due: "14 Dec",
  },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--caution:#a85400] [--problem:#a0161d] [--good:#1c6b46] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--panel:#f5f5f6] [--glimpse:#ffffff] [--band:#f5f5f6] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--redact:rgb(0_0_0/0.11)] [--bar:#1b1b1d] [--pill:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] dark:[--caution:#ffb454] dark:[--problem:#ff9a9c] dark:[--good:#7fd6a5] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1c1c1e] dark:[--panel:#161618] dark:[--glimpse:#1e1e20] dark:[--band:#28282b] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--redact:rgb(255_255_255/0.12)] dark:[--bar:#2b2b2e] dark:[--pill:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)]"

const SECONDARY = "text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)]"
const TEXT_LINK = cn(
  "cursor-pointer rounded-[var(--hui-radius-1)] underline-offset-4 hover:text-[var(--hui-color-foreground-base-primary)] hover:underline",
  FOCUS
)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DOMAIN_PATTERN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

/** The wall-clock time a number of minutes from now, e.g. "09:56". */
function clockIn(minutes: number) {
  return new Date(Date.now() + minutes * 60_000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
}

/** Finds the person behind an email by first name, e.g. ines@ → Ines Duarte. */
function personFor(email: string, people: Person[]) {
  const local = email.split("@")[0] ?? ""
  const plain = (value: string) => value.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
  const match = people.find((person) => plain(person.name.split(" ")[0]) === plain(local))
  if (match) return match
  const guess = local.replace(/[._-].*/, "")
  return { name: guess ? guess[0].toUpperCase() + guess.slice(1) : email, color: "neutral" as AvatarColor }
}

/* -------------------------------------------------------------- Pieces */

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

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.19-1.79 4.13-1.15 1.15-2.93 2.4-6.05 2.4-4.83 0-8.6-3.89-8.6-8.72s3.77-8.72 8.6-8.72c2.6 0 4.51 1.03 5.91 2.35l2.31-2.31C18.75 1.44 16.13 0 12.48 0 5.87 0 .31 5.39.31 12s5.56 12 12.17 12c3.57 0 6.27-1.17 8.37-3.36 2.16-2.16 2.84-5.21 2.84-7.67 0-.76-.05-1.47-.17-2.05H12.48Z"
      />
    </svg>
  )
}

function MicrosoftMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M1 1h6.5v6.5H1zM8.5 1H15v6.5H8.5zM1 8.5h6.5V15H1zM8.5 8.5H15V15H8.5z" fill="currentColor" />
    </svg>
  )
}

/** A small page with a folded corner and the document's type on it. */
function DocMark({ kind, className }: { kind: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative block h-[34px] w-7 shrink-0", className)}>
      <svg className="absolute inset-0 size-full" fill="none" viewBox="0 0 28 34">
        <path
          d="M4.25.75h14.5l6.5 6.5v22.5a3.5 3.5 0 0 1-3.5 3.5H4.25a3.5 3.5 0 0 1-3.5-3.5V4.25a3.5 3.5 0 0 1 3.5-3.5Z"
          fill="var(--sheet)"
          stroke="var(--sheet-edge)"
          strokeWidth="0.75"
        />
        <path d="M18.75.75v4a2.5 2.5 0 0 0 2.5 2.5h4" stroke="var(--sheet-edge)" strokeWidth="0.75" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="11" x="5.5" y="10" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="15" x="5.5" y="13.25" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="9" x="5.5" y="16.5" />
      </svg>
      <span className="absolute inset-x-0 bottom-1 text-center text-[10px] leading-none font-medium tracking-[-0.04em] text-[var(--hui-color-foreground-base-secondary)]">
        {kind}
      </span>
    </span>
  )
}

/**
 * Approvers in order. People who approved wear their tint; the one it waits on
 * has brighter initials, and the one who sent it back a caution ring.
 */
function Approvals({
  approvals,
  colors,
  viewer,
}: {
  approvals: WaitingDocument["approvals"]
  colors: Map<string, AvatarColor>
  viewer?: string | null
}) {
  return (
    <span className="flex items-center gap-[5px]">
      {approvals.map((approval) => (
        <Avatar
          key={approval.name}
          color={approval.state === "approved" ? (colors.get(approval.name) ?? "neutral") : "neutral"}
          size="3"
          className={cn(
            approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
            approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
            approval.state === "changes" &&
              "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--glimpse),0_0_0_3px_var(--caution)]",
            approval.name === viewer &&
              approval.state === "waiting" &&
              "shadow-[0_0_0_1.5px_var(--glimpse),0_0_0_3px_var(--hui-color-background-accent-emphasis)]"
          )}
        >
          <AvatarFallback>{initials(approval.name)}</AvatarFallback>
        </Avatar>
      ))}
    </span>
  )
}

function FieldMessage({ id, tone, children }: { id: string; tone: "error" | "note"; children: React.ReactNode }) {
  return (
    <p
      id={id}
      className={cn(
        "m-0 flex gap-2 text-[13px] leading-[18px]",
        tone === "error" ? "text-[var(--problem)]" : SECONDARY
      )}
    >
      {tone === "error" ? <CircleAlertIcon aria-hidden="true" className="mt-px size-4 shrink-0" /> : null}
      <span>{children}</span>
    </p>
  )
}

/** Documents whose turn belongs to a person: theirs when named, otherwise the ones marked "you". */
function waitingOn(documents: WaitingDocument[], viewer: string | null) {
  if (!viewer) return documents.filter((doc) => doc.on === "you")
  return documents.filter((doc) => doc.approvals.some((a) => a.name === viewer && a.state === "waiting"))
}

/* --------------------------------------------------------------- Block */

type Step = "email" | "password" | "link-sent" | "sso" | "done"
type Busy = null | "email" | "password" | "link" | "resend" | "google" | "microsoft" | "sso"

export function AuthSignIn({
  productName = "Recto",
  workspace = "Harrow Legal",
  workspaceAddress = "harrow.recto.app",
  dateLabel,
  accounts = DEFAULT_ACCOUNTS,
  recentAccounts = ["ines@harrow.co", "tomas@harrow.co"],
  ssoConnections = [{ domain: "harrow.co", provider: "Okta" }],
  maxAttempts = 5,
  people = PEOPLE,
  documents = DOCUMENTS,
  onSubmit,
  onSignedIn,
  workspaceHref,
  onSignUp,
  signUpHref,
  privacyHref,
  termsHref,
  helpHref,
  className,
}: AuthSignInProps) {
  const titleId = React.useId()
  const uid = React.useId()
  const ids = {
    email: `${uid}-email`,
    emailMsg: `${uid}-email-msg`,
    password: `${uid}-password`,
    passwordMsg: `${uid}-password-msg`,
    caps: `${uid}-caps`,
    domain: `${uid}-domain`,
    domainMsg: `${uid}-domain-msg`,
  }

  const [step, setStep] = React.useState<Step>("email")
  const [busy, setBusy] = React.useState<Busy>(null)
  const [email, setEmail] = React.useState("")
  const [emailError, setEmailError] = React.useState<null | "empty" | "format" | "unknown">(null)
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [passwordError, setPasswordError] = React.useState<string | null>(null)
  const [attemptsLeft, setAttemptsLeft] = React.useState(maxAttempts)
  const [lockedUntil, setLockedUntil] = React.useState<string | null>(null)
  const [capsLock, setCapsLock] = React.useState(false)
  const [domain, setDomain] = React.useState("")
  const [domainError, setDomainError] = React.useState<string | null>(null)
  const [provider, setProvider] = React.useState<string | null>(null)
  const [linkExpires, setLinkExpires] = React.useState("")
  const [resent, setResent] = React.useState(false)
  const [doneMethod, setDoneMethod] = React.useState<SignInMethod>("password")
  const [signUpOffered, setSignUpOffered] = React.useState(false)
  const [peek, setPeek] = React.useState<string | null>(null)

  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const emailRef = React.useRef<HTMLInputElement>(null)
  const passwordRef = React.useRef<HTMLInputElement>(null)
  const domainRef = React.useRef<HTMLInputElement>(null)
  const shownStep = React.useRef<Step>("email")

  const locked = lockedUntil !== null
  const normalizedEmail = email.trim().toLowerCase()
  const person = personFor(normalizedEmail, people)
  const firstName = person.name.split(" ")[0]
  const colors = React.useMemo(() => new Map(people.map((p) => [p.name, p.color])), [people])
  const signedIn = step === "done"

  // Move focus to what matters for each step, never on first load.
  React.useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    if (step === "email") emailRef.current?.focus()
    else if (step === "password") passwordRef.current?.focus()
    else if (step === "sso") domainRef.current?.focus()
    else headingRef.current?.focus()
  }, [step])

  function finish(method: SignInMethod) {
    setDoneMethod(method)
    setStep("done")
    onSignedIn?.(method, normalizedEmail)
  }

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault()
    setSignUpOffered(false)
    if (!normalizedEmail) return failEmail("empty")
    if (!EMAIL_PATTERN.test(normalizedEmail)) return failEmail("format")
    const sso = ssoConnections.find((c) => c.domain === normalizedEmail.split("@")[1])
    setBusy("email")
    await wait(450)
    setBusy(null)
    if (!accounts.map((a) => a.toLowerCase()).includes(normalizedEmail)) return failEmail("unknown")
    setEmailError(null)
    setDomain(sso?.domain ?? "")
    setStep("password")
  }

  function failEmail(kind: "empty" | "format" | "unknown") {
    setEmailError(kind)
    emailRef.current?.focus()
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault()
    if (locked) return
    if (!password) {
      setPasswordError("Enter your password.")
      passwordRef.current?.focus()
      return
    }
    setBusy("password")
    const check = onSubmit ?? (async ({ password: value }) => (await wait(650), value === "recto"))
    let ok: boolean
    try {
      ok = await check({ email: normalizedEmail, password })
    } catch {
      setPasswordError("We couldn’t reach the sign-in service. Try again.")
      requestAnimationFrame(() => passwordRef.current?.focus())
      return
    } finally {
      setBusy(null)
    }
    if (ok) {
      setPasswordError(null)
      finish("password")
      return
    }
    const left = attemptsLeft - 1
    setAttemptsLeft(left)
    setPassword("")
    if (left <= 0) {
      setPasswordError(null)
      setLockedUntil(clockIn(15))
      return
    }
    setPasswordError(
      `That password isn't right. ${left} ${left === 1 ? "try" : "tries"} left before sign-in locks for 15 minutes.`
    )
    passwordRef.current?.focus()
  }

  async function sendLink() {
    setBusy("link")
    await wait(600)
    setBusy(null)
    setResent(false)
    setLinkExpires(clockIn(15))
    setStep("link-sent")
  }

  async function resendLink() {
    setBusy("resend")
    await wait(700)
    setBusy(null)
    setLinkExpires(clockIn(15))
    setResent(true)
  }

  async function social(method: "google" | "microsoft") {
    setBusy(method)
    await wait(900)
    setBusy(null)
    if (!normalizedEmail) setEmail(accounts[0] ?? "")
    finish(method)
  }

  async function submitDomain(event: React.FormEvent) {
    event.preventDefault()
    const value = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^.*@/, "").replace(/\/.*$/, "")
    if (!value) {
      setDomainError("Enter your work domain, like harrow.co.")
      domainRef.current?.focus()
      return
    }
    if (!DOMAIN_PATTERN.test(value)) {
      setDomainError("Enter only the domain, like harrow.co, with no spaces or slashes.")
      domainRef.current?.focus()
      return
    }
    setBusy("sso")
    await wait(700)
    const connection = ssoConnections.find((c) => c.domain === value)
    if (!connection) {
      setBusy(null)
      setDomainError(`Single sign-on isn't set up for ${value}. Sign in with your email, or ask your admin to turn it on.`)
      domainRef.current?.focus()
      return
    }
    setProvider(connection.provider)
    await wait(900)
    setBusy(null)
    setProvider(null)
    setDomainError(null)
    if (!normalizedEmail) setEmail(accounts[0] ?? "")
    finish("sso")
  }

  function reset() {
    setStep("email")
    setPassword("")
    setPasswordError(null)
    setEmailError(null)
    setDomainError(null)
    setAttemptsLeft(maxAttempts)
    setLockedUntil(null)
    setResent(false)
  }

  function openSso() {
    setDomainError(null)
    const at = normalizedEmail.split("@")[1]
    if (at && !domain) setDomain(at)
    setStep("sso")
  }

  const emailMessage =
    emailError === "empty"
      ? "Enter the email you use for work."
      : emailError === "format"
        ? "That doesn't look like an email address. Check for a missing @ or domain."
        : emailError === "unknown"
          ? `No ${productName} account uses ${normalizedEmail}. Check the spelling, or create an account with it.`
          : null

  const anyBusy = busy !== null
  const knownAccounts = accounts.map((a) => a.toLowerCase())
  // Whose desk the preview shows: a hovered recent account, else a known typed email.
  const viewerEmail = peek ?? (knownAccounts.includes(normalizedEmail) ? normalizedEmail : null)
  const viewerMatch = viewerEmail ? people.find((p) => p.name === personFor(viewerEmail, people).name) : undefined
  const viewer = viewerMatch?.name ?? null
  const mine = waitingOn(documents ?? [], viewer)
  const lateMine = mine.filter((doc) => doc.late).length
  const recent = recentAccounts
    .map((address) => address.toLowerCase())
    .filter((address) => knownAccounts.includes(address))
    .map((address) => ({ address, person: personFor(address, people), count: waitingOn(documents ?? [], personFor(address, people).name).length }))

  async function continueAs(address: string) {
    setEmail(address)
    setEmailError(null)
    setSignUpOffered(false)
    setPeek(null)
    setBusy("email")
    await wait(350)
    setBusy(null)
    const sso = ssoConnections.find((c) => c.domain === address.split("@")[1])
    setDomain(sso?.domain ?? "")
    setStep("password")
  }

  const heading = (text: React.ReactNode, extra?: string) => (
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
  const lede = (children: React.ReactNode) => (
    <p className={cn("mt-2 mb-0 text-[14px] leading-[22px] text-balance", SECONDARY)}>{children}</p>
  )

  // Who is signing in, with a way to change it.
  const accountChip = (
    <div className="mt-6 flex items-center gap-3 rounded-[12px] bg-[var(--wash)] py-2 ps-2 pe-1.5">
      <Avatar color={person.color} size="4" aria-hidden="true">
        <AvatarFallback>{initials(person.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[18px] font-medium">{person.name}</span>
        <span className={cn("block truncate text-[13px] leading-[18px]", SECONDARY)}>{normalizedEmail}</span>
      </span>
      <Button size="sm" variant="ghost" onClick={reset} aria-label="Use a different email">
        Change
      </Button>
    </div>
  )

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "[--hui-density-control-height:40px] grid min-h-svh w-full grid-cols-[minmax(0,1fr)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]",
        documents && "lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]",
        className
      )}
    >
      {/* Form column */}
      <div className="flex min-h-svh flex-col px-5 pt-5 pb-5 sm:px-10 sm:pt-7 sm:pb-7">
        <header className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2">
            <RectoMark className="size-5" />
            <span className="text-[15px] leading-none font-semibold tracking-[-0.02em]">{productName}</span>
          </span>
          {!signedIn && (onSignUp || signUpHref) ? (
            <p className={cn("m-0 text-[13px]", SECONDARY)}>
              <span className="max-sm:hidden">New to {productName}? </span>
              {onSignUp ? (
                <button type="button" onClick={() => onSignUp(normalizedEmail)}
                  className={cn(TEXT_LINK, "font-medium text-[var(--hui-color-foreground-base-primary)]")}>
                  Create an account
                </button>
              ) : (
                <a className={cn(TEXT_LINK, "font-medium text-[var(--hui-color-foreground-base-primary)]")} href={signUpHref}>
                  Create an account
                </a>
              )}
            </p>
          ) : null}
        </header>

        <div className="flex flex-1 flex-col justify-center py-8 lg:justify-start lg:pt-[max(2rem,12vh)]">
          <div className="mx-auto w-full max-w-[23rem]">
            {/* Phones: one line about what's waiting, in place of the preview. */}
            {documents && step === "email" ? (
              <div className="mb-7 flex items-center gap-3 rounded-[14px] bg-[var(--wash)] px-3 py-2.5 lg:hidden">
                <span aria-hidden="true" className="flex shrink-0 gap-1">
                  {mine.slice(0, 3).map((doc) => (
                    <DocMark key={doc.title} kind={doc.kind} className="h-[29px] w-6" />
                  ))}
                </span>
                <p className="m-0 min-w-0 text-[13px] leading-[18px]">
                  <span className="font-medium">
                    {mine.length} waiting on you in {workspace}
                  </span>
                  <br />
                  <span className={SECONDARY}>
                    {lateMine ? <span className="text-[var(--caution)]">{lateMine} late</span> : null}
                    {lateMine ? " · " : ""}Sign in to open them
                  </span>
                </p>
              </div>
            ) : null}

            {step === "email" ? (
              <>
                {heading(<>Sign in to {workspace}</>)}
                {lede("Use your work email. We'll ask for your password, or send a link.")}

                <form noValidate onSubmit={submitEmail} className="mt-7 flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={ids.email}>Work email</Label>
                    <Input
                      ref={emailRef}
                      id={ids.email}
                      type="email"
                      autoComplete="username"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value)
                        if (emailError) setEmailError(null)
                      }}
                      aria-invalid={emailError ? true : undefined}
                      aria-describedby={emailMessage ? ids.emailMsg : undefined}
                    />
                    <div aria-live="polite" className="empty:hidden">
                      {emailMessage ? (
                        <FieldMessage id={ids.emailMsg} tone="error">
                          {emailMessage}
                        </FieldMessage>
                      ) : null}
                    </div>
                    {emailError === "unknown" && (onSignUp || signUpHref) ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          render={!onSignUp && signUpHref ? <a href={signUpHref} /> : undefined}
                          onClick={onSignUp ? () => {
                            setSignUpOffered(true)
                            onSignUp(normalizedEmail)
                          } : undefined}
                        >
                          {onSignUp ? "Create an account with this email" : "Create an account"}
                        </Button>
                        {signUpOffered ? (
                          <span role="status" className={cn("text-[13px]", SECONDARY)}>
                            Opening sign-up…
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <Button type="submit" className="mt-1 w-full" disabled={anyBusy}>
                    {busy === "email" ? <Spinner decorative /> : null}
                    {busy === "email" ? "Checking…" : "Continue"}
                  </Button>
                </form>

                <div className={cn("my-6 flex items-center gap-3 text-[13px]", SECONDARY)}>
                  <span aria-hidden="true" className="h-[0.5px] flex-1 bg-[var(--rule)]" />
                  or sign in with
                  <span aria-hidden="true" className="h-[0.5px] flex-1 bg-[var(--rule)]" />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline" className="w-full" disabled={anyBusy} onClick={() => social("google")} aria-label="Continue with Google">
                    {busy === "google" ? <Spinner decorative /> : <GoogleMark className="size-3.5" />}
                    Google
                  </Button>
                  <Button variant="outline" className="w-full" disabled={anyBusy} onClick={() => social("microsoft")} aria-label="Continue with Microsoft">
                    {busy === "microsoft" ? <Spinner decorative /> : <MicrosoftMark className="size-3" />}
                    Microsoft
                  </Button>
                  <Button variant="outline" className="w-full" disabled={anyBusy} onClick={openSso} aria-label="Continue with SSO">
                    <Building2Icon aria-hidden="true" />
                    SSO
                  </Button>
                </div>

                {recent.length ? (
                  <div className="mt-9">
                    <p className={cn("m-0 mb-2 text-[13px] leading-[18px]", SECONDARY)}>Signed in on this device before</p>
                    <ul className="m-0 -mx-2 flex list-none flex-col gap-0.5 p-0" onMouseLeave={() => setPeek(null)}>
                      {recent.map(({ address, person: who, count }) => (
                        <li key={address}>
                          <button
                            type="button"
                            disabled={anyBusy}
                            onClick={() => continueAs(address)}
                            onMouseEnter={() => setPeek(address)}
                            onFocus={() => setPeek(address)}
                            onBlur={() => setPeek(null)}
                            className={cn(
                              "group flex w-full cursor-pointer items-center gap-3 rounded-[12px] px-2 py-2 text-start transition-colors duration-150 hover:bg-[var(--wash)] disabled:cursor-default disabled:opacity-60",
                              peek === address && "bg-[var(--wash)]",
                              FOCUS
                            )}
                          >
                            <Avatar color={who.color} size="4" aria-hidden="true">
                              <AvatarFallback>{initials(who.name)}</AvatarFallback>
                            </Avatar>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] leading-5 font-medium">{who.name}</span>
                              <span className={cn("block truncate text-[13px] leading-[18px]", SECONDARY)}>{address}</span>
                            </span>
                            <span className={cn("shrink-0 text-[13px] tabular-nums", SECONDARY)}>
                              {count ? `${count} waiting` : "Nothing waiting"}
                            </span>
                            <ChevronRightIcon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)] transition-transform duration-150 group-hover:translate-x-0.5"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : null}

            {step === "password" ? (
              <>
                {heading(`Welcome back, ${firstName}`)}
                {lede(<>Enter your password for {workspace}.</>)}
                {accountChip}

                <form noValidate onSubmit={submitPassword} className="mt-5 flex flex-col gap-3">
                  <input type="email" hidden readOnly autoComplete="username" value={normalizedEmail} />
                  {locked ? (
                    <div
                      role="alert"
                      className="flex gap-3 rounded-[12px] bg-[var(--wash)] px-3.5 py-3 text-[13px] leading-[19px]"
                    >
                      <ClockIcon aria-hidden="true" className="mt-px size-4 shrink-0 text-[var(--caution)]" />
                      <span>
                        <span className="block font-medium">Sign-in is locked until {lockedUntil}</span>
                        <span className={SECONDARY}>
                          {maxAttempts} wrong passwords in a row. Email yourself a link to get in now, or try again after{" "}
                          {lockedUntil}.
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <Label htmlFor={ids.password}>Password</Label>
                        <button type="button" onClick={sendLink} className={cn(TEXT_LINK, "text-[13px]", SECONDARY)}>
                          Forgot password?
                        </button>
                      </div>
                      <InputGroup>
                        <InputGroupInput
                          ref={passwordRef}
                          id={ids.password}
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(event) => {
                            setPassword(event.target.value)
                          }}
                          onKeyUp={(event) => setCapsLock(event.getModifierState("CapsLock"))}
                          onBlur={() => setCapsLock(false)}
                          aria-invalid={passwordError ? true : undefined}
                          aria-describedby={
                            [passwordError ? ids.passwordMsg : null, capsLock ? ids.caps : null].filter(Boolean).join(" ") ||
                            undefined
                          }
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            size="icon-xs"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword((value) => !value)}
                          >
                            {showPassword ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                      <div aria-live="polite" className="flex flex-col gap-1.5 empty:hidden">
                        {passwordError ? (
                          <FieldMessage id={ids.passwordMsg} tone="error">
                            {passwordError}
                          </FieldMessage>
                        ) : null}
                        {capsLock ? (
                          <FieldMessage id={ids.caps} tone="note">
                            Caps Lock is on.
                          </FieldMessage>
                        ) : null}
                      </div>
                    </div>
                  )}
                  {!locked ? (
                    <Button type="submit" className="mt-1 w-full" disabled={anyBusy}>
                      {busy === "password" ? <Spinner decorative /> : null}
                      {busy === "password" ? "Signing in…" : "Sign in"}
                    </Button>
                  ) : null}
                  <Button variant={locked ? "default" : "ghost"} className="w-full" disabled={anyBusy} onClick={sendLink}>
                    {busy === "link" ? <Spinner decorative /> : null}
                    {busy === "link" ? "Sending link…" : "Email me a sign-in link"}
                  </Button>
                  {domain && ssoConnections.some((c) => c.domain === domain) && !locked ? (
                    <p className={cn("m-0 text-center text-[13px]", SECONDARY)}>
                      {domain} uses single sign-on.{" "}
                      <button type="button" onClick={openSso} className={cn(TEXT_LINK, "text-[var(--hui-color-foreground-base-primary)] underline")}>
                        Use SSO
                      </button>
                    </p>
                  ) : null}
                </form>
              </>
            ) : null}

            {step === "link-sent" ? (
              <div>
                {heading("Check your email")}
                {lede(
                  <>
                    We sent a sign-in link to{" "}
                    <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">{normalizedEmail}</span>. It
                    works once, until {linkExpires}. You can close this tab.
                  </>
                )}
                <dl className="mt-6 mb-0 flex flex-col gap-2.5 rounded-[12px] bg-[var(--wash)] px-3.5 py-3 text-[13px] leading-[18px]">
                  <div className="flex justify-between gap-4">
                    <dt className={SECONDARY}>From</dt>
                    <dd className="m-0">{productName} &lt;signin@recto.app&gt;</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className={SECONDARY}>Subject</dt>
                    <dd className="m-0 truncate">Your link to {workspace}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className={SECONDARY}>Opens</dt>
                    <dd className="m-0">{workspaceAddress}, on any device</dd>
                  </div>
                </dl>
                <p className={cn("mt-4 mb-0 text-[13px] leading-[18px]", SECONDARY)}>
                  Not there after a minute? Look in spam, or search for &ldquo;{productName}&rdquo;.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <Button className="w-full" onClick={() => finish("link")}>
                    Open the link
                  </Button>
                  <Button variant="outline" className="w-full" disabled={anyBusy} onClick={resendLink}>
                    {busy === "resend" ? <Spinner decorative /> : null}
                    {busy === "resend" ? "Sending…" : "Send the link again"}
                  </Button>
                </div>
                <p role="status" className="mt-3 mb-0 min-h-[18px] text-[13px] leading-[18px] text-[var(--good)]">
                  {resent ? `Sent again. Only the newest link works, until ${linkExpires}.` : ""}
                </p>
                <button type="button" onClick={reset} className={cn(TEXT_LINK, "mt-1 text-[13px]", SECONDARY)}>
                  Use a different email
                </button>
              </div>
            ) : null}

            {step === "sso" ? (
              <>
                <Button variant="link" size="sm" className="-ms-2.5 mb-5" onClick={() => setStep("email")}>
                  <ArrowLeftIcon aria-hidden="true" />
                  Other ways to sign in
                </Button>
                {heading("Sign in with SSO")}
                {lede("We'll send you to your company's sign-in page, then straight back here.")}
                <form noValidate onSubmit={submitDomain} className="mt-7 flex flex-col gap-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={ids.domain}>Work domain</Label>
                    <InputGroup>
                      <InputGroupAddon>
                        <span className={cn("text-[14px]", SECONDARY)}>@</span>
                      </InputGroupAddon>
                      <InputGroupInput
                        ref={domainRef}
                        id={ids.domain}
                        placeholder="harrow.co"
                        autoComplete="off"
                        spellCheck={false}
                        value={domain}
                        onChange={(event) => {
                          setDomain(event.target.value)
                          if (domainError) setDomainError(null)
                        }}
                        aria-invalid={domainError ? true : undefined}
                        aria-describedby={ids.domainMsg}
                      />
                    </InputGroup>
                    <div aria-live="polite">
                      <FieldMessage id={ids.domainMsg} tone={domainError ? "error" : "note"}>
                        {domainError ?? (provider ? `Found it. Sending you to ${provider}…` : "The part of your email after the @.")}
                      </FieldMessage>
                    </div>
                  </div>
                  <Button type="submit" className="mt-1 w-full" disabled={anyBusy}>
                    {busy === "sso" ? <Spinner decorative /> : null}
                    {busy === "sso" ? (provider ? `Opening ${provider}…` : "Finding your company…") : "Continue"}
                  </Button>
                </form>
              </>
            ) : null}

            {step === "done" ? (
              <div>
                <span className="flex size-9 items-center justify-center rounded-full bg-[var(--wash)] text-[var(--good)]">
                  <CheckIcon aria-hidden="true" className="size-4.5" />
                </span>
                {heading(`You're in, ${firstName}`, "mt-5")}
                <p role="status" className={cn("mt-2 mb-0 text-[14px] leading-[22px]", SECONDARY)}>
                  {doneMethod === "google"
                    ? "Signed in with Google."
                    : doneMethod === "microsoft"
                      ? "Signed in with Microsoft."
                      : doneMethod === "sso"
                        ? "Your company confirmed it's you."
                        : doneMethod === "link"
                          ? `Signed in from the link sent to ${normalizedEmail}.`
                          : `Signed in as ${normalizedEmail}.`}{" "}
                  {mine.length
                    ? `${workspace} has ${mine.length} ${mine.length === 1 ? "document" : "documents"} waiting for you.`
                    : `Welcome to ${workspace}.`}
                </p>
                <div className="mt-7 flex gap-2">
                  {workspaceHref && <Button render={<a href={workspaceHref} />}>Open {workspace}</Button>}
                  <Button variant="ghost" onClick={reset}>
                    Sign out
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {(privacyHref || termsHref || helpHref) && (
          <footer className={cn("flex flex-wrap gap-x-4 gap-y-1 text-[13px]", SECONDARY)}>
            {privacyHref && <a className={TEXT_LINK} href={privacyHref}>Privacy</a>}
            {termsHref && <a className={TEXT_LINK} href={termsHref}>Terms</a>}
            {helpHref && <a className={TEXT_LINK} href={helpHref}>Help</a>}
          </footer>
        )}
      </div>

      {/* The workspace waiting behind sign-in. Titles stay hidden until then. */}
      {documents ? (
        <aside
          aria-label={`${workspace}, behind sign-in`}
          className="relative m-2 hidden min-h-0 overflow-hidden rounded-[20px] bg-[var(--panel)] lg:block"
        >
          <p className="sr-only" aria-live="polite">
            {signedIn
              ? `${mine.length} documents are waiting on you: ${mine.map((doc) => doc.title).join(", ")}.`
              : `${mine.length} documents are waiting on you${lateMine ? `, ${lateMine} late` : ""}. Titles show after you sign in.`}
          </p>
          <div aria-hidden="true">
            <div className={cn("flex items-center justify-between px-8 pt-5 text-[13px] leading-5", SECONDARY)}>
              <span className="flex items-center gap-1.5">
                <LockIcon className="size-3.5" />
                {workspaceAddress}
              </span>
              {dateLabel ? <span>{dateLabel}</span> : null}
            </div>

            <WorkspaceGlimpse
              documents={documents}
              colors={colors}
              workspace={workspace}
              signedIn={signedIn}
              viewer={viewer}
            />

            <div className="absolute inset-x-0 bottom-7 flex justify-center px-6">
              <span
                className={cn(
                  "flex h-10 items-center gap-2 rounded-full bg-[var(--bar)] ps-3.5 pe-4 text-[13px] text-[var(--bar-ink)] shadow-[var(--pill)]",
                )}
              >
                {signedIn ? (
                  <>
                    <CheckIcon className="size-4 text-[var(--bar-dim)]" />
                    Signed in as {firstName}
                    <span className="text-[var(--bar-dim)]">· opening Waiting on you</span>
                  </>
                ) : (
                  <>
                    <LockIcon className="size-4 text-[var(--bar-dim)]" />
                    {viewer ? (
                      <>
                        {viewer.split(" ")[0]}&rsquo;s desk
                        <span className="text-[var(--bar-dim)]">· titles show after sign-in</span>
                      </>
                    ) : (
                      "Titles stay hidden until you sign in"
                    )}
                  </>
                )}
              </span>
            </div>
          </div>
        </aside>
      ) : null}
    </section>
  )
}

/** A miniature of the workspace's "Waiting on you" page, cropped by the panel edge. */
function WorkspaceGlimpse({
  documents,
  colors,
  workspace,
  signedIn,
  viewer,
}: {
  documents: WaitingDocument[]
  colors: Map<string, AvatarColor>
  workspace: string
  signedIn: boolean
  viewer: string | null
}) {
  const mine = waitingOn(documents, viewer)
  const lateMine = mine.filter((doc) => doc.late).length
  const ready = documents.filter((doc) => doc.on === "ready" && !mine.includes(doc))
  const others = documents.filter((doc) => !mine.includes(doc) && !ready.includes(doc))
  const viewerFirst = viewer?.split(" ")[0]
  const nav = [
    { label: "Waiting on you", count: mine.length, picked: true },
    { label: "Documents", count: 14 },
    { label: "Signed", count: 3 },
    { label: "Templates" },
    { label: "Team", count: 7 },
  ]

  const row = (doc: WaitingDocument) => (
    <li
      key={doc.title}
      className="flex items-center gap-3.5 py-2.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1 motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      <DocMark kind={doc.kind} />
      <div className="min-w-0 flex-1">
        <div className="flex h-5 items-center">
          {signedIn ? (
            <span className="truncate text-[14px] leading-5 font-medium tracking-[-0.006em] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]">
              {doc.title}
            </span>
          ) : (
            <span
              className="block h-[9px] rounded-[3px] bg-[var(--redact)]"
              style={{ width: `${Math.round(doc.title.length * 6.6)}px` }}
            />
          )}
        </div>
        <p className="m-0 truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          {doc.late ? <span className="text-[var(--caution)]">{doc.late} days late · </span> : null}
          {doc.note}
        </p>
      </div>
      <span className="max-xl:hidden">
        <Approvals approvals={doc.approvals} colors={colors} viewer={viewer} />
      </span>
      <span
        className={cn(
          "w-16 shrink-0 text-end text-[13px] leading-5 tabular-nums",
          doc.late ? "font-medium text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-primary)]"
        )}
      >
        {doc.due}
      </span>
    </li>
  )

  return (
    <div
      className={cn(
        "absolute top-[76px] right-[-72px] bottom-[-32px] left-10 grid grid-cols-[minmax(0,1fr)] overflow-hidden xl:grid-cols-[176px_minmax(0,1fr)] rounded-[16px] bg-[var(--glimpse)] shadow-[var(--card)]",
      )}
    >
      {/* Sidebar */}
      {/* Narrow panels keep the page and drop the sidebar, so the rows keep their text. */}
      <div className="flex flex-col gap-0.5 border-e border-[var(--rule)] p-3 max-xl:hidden">
        <div className="mb-3 flex items-center gap-2 px-1.5 pt-1">
          <Avatar color="iris" shape="rounded" size="3">
            <AvatarFallback>HL</AvatarFallback>
          </Avatar>
          <span className="truncate text-[13px] leading-5 font-medium">{workspace}</span>
        </div>
        {nav.map((item) => (
          <span
            key={item.label}
            className={cn(
              "flex h-8 items-center justify-between rounded-[8px] px-2 text-[13px]",
              item.picked
                ? "bg-[var(--band)] font-medium"
                : "text-[var(--hui-color-foreground-base-secondary)]"
            )}
          >
            {item.label}
            {item.count ? <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{item.count}</span> : null}
          </span>
        ))}
      </div>

      {/* Page */}
      <div className="ps-8 pe-[104px] pt-7">
        <p className="m-0 text-[22px] leading-7 font-semibold tracking-[-0.02em]">
          {viewerFirst && !signedIn ? `Waiting on ${viewerFirst}` : "Waiting on you"}
        </p>
        <p className="mt-1 mb-0 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          {mine.length ? `${mine.length} ${mine.length === 1 ? "document" : "documents"}` : "Nothing on your desk"}
          {lateMine ? (
            <>
              {" · "}
              <span className="text-[var(--caution)]">{lateMine} late</span>
            </>
          ) : null}
          {" · "}
          {others.length} more with the team
        </p>

        <div className="mt-5 flex h-8 items-center gap-2 rounded-[10px] bg-[var(--band)] px-2.5 text-[13px] font-medium">
          {viewerFirst && !signedIn ? `${viewerFirst}'s turn` : "Your turn"}
          <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{mine.length}</span>
        </div>
        {mine.length ? (
          <ul key={viewer ?? "you"} className="m-0 mt-1 list-none p-0">
            {mine.map(row)}
          </ul>
        ) : (
          <p className="m-0 py-4 ps-2.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
            Nothing waits on {viewerFirst ?? "you"} today.
          </p>
        )}

        <div className="mt-4 flex h-8 items-center gap-2 rounded-[10px] bg-[var(--band)] px-2.5 text-[13px] font-medium">
          With the team
          <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{others.length}</span>
        </div>
        <ul key={`${viewer ?? "you"}-others`} className="m-0 mt-1 list-none p-0">
          {others.map(row)}
        </ul>

        {ready.length ? (
          <>
            <div className="mt-4 flex h-8 items-center gap-2 rounded-[10px] bg-[var(--band)] px-2.5 text-[13px] font-medium">
              Ready to send
              <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{ready.length}</span>
            </div>
            <ul className="m-0 mt-1 list-none p-0">{ready.map(row)}</ul>
          </>
        ) : null}
      </div>
    </div>
  )
}

export type { AuthSignInProps, SignInMethod, WaitingDocument, SsoConnection, Person as SignInPerson }

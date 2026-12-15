"use client"

import * as React from "react"
import { Check, FileText, ImageUp, LoaderCircle, Mail } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/default/ui/combobox"
import { Input } from "@/registry/default/ui/input"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

type DateFormat = "long" | "day-month" | "month-day" | "iso"
type ClockFormat = "24" | "12"
type InitialsColor = "neutral" | "iris" | "cyan" | "grass" | "gold" | "pink" | "sky" | "purple"

interface TimeZoneOption {
  value: string
  label: string
}

interface ProfileValues {
  /** An image URL, or null to show initials. */
  photo: string | null
  /** The color behind your initials when there is no photo. */
  color: InitialsColor
  name: string
  email: string
  title: string
  timeZone: string
  dateFormat: DateFormat
  clock: ClockFormat
}

/** Someone else in the approver list, for the preview. */
interface Colleague {
  name: string
  title: string
  color: InitialsColor
  timeZone: string
  city: string
}

const TIME_ZONES: TimeZoneOption[] = [
  { value: "Pacific/Honolulu", label: "Honolulu" },
  { value: "America/Los_Angeles", label: "Los Angeles" },
  { value: "America/Denver", label: "Denver" },
  { value: "America/Chicago", label: "Chicago" },
  { value: "America/New_York", label: "New York" },
  { value: "America/Sao_Paulo", label: "São Paulo" },
  { value: "Atlantic/Azores", label: "Azores" },
  { value: "Europe/Lisbon", label: "Lisbon" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Madrid", label: "Madrid" },
  { value: "Europe/Berlin", label: "Berlin" },
  { value: "Europe/Athens", label: "Athens" },
  { value: "Africa/Lagos", label: "Lagos" },
  { value: "Africa/Nairobi", label: "Nairobi" },
  { value: "Asia/Dubai", label: "Dubai" },
  { value: "Asia/Kolkata", label: "Kolkata" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
  { value: "Pacific/Auckland", label: "Auckland" },
]

const COLORS: { value: InitialsColor; label: string }[] = [
  { value: "neutral", label: "Gray" },
  { value: "iris", label: "Iris" },
  { value: "cyan", label: "Cyan" },
  { value: "grass", label: "Green" },
  { value: "gold", label: "Gold" },
  { value: "pink", label: "Pink" },
]

const DATE_FORMATS: { value: DateFormat; label: string }[] = [
  { value: "long", label: "Written out" },
  { value: "day-month", label: "Day first" },
  { value: "month-day", label: "Month first" },
  { value: "iso", label: "Year first" },
]

const COLLEAGUES: Colleague[] = [
  { name: "Lena Fischer", title: "Legal counsel", color: "grass", timeZone: "Europe/Berlin", city: "Berlin" },
  { name: "Sam Okafor", title: "Sales lead", color: "sky", timeZone: "America/New_York", city: "New York" },
]

const DEFAULT_PROFILE: ProfileValues = {
  photo: null,
  color: "iris",
  name: "Ines Duarte",
  email: "ines@harrow.co",
  title: "Legal lead",
  timeZone: "Europe/Lisbon",
  dateFormat: "long",
  clock: "24",
}

/** Monday 7 December 2026, 09:41 in Lisbon. */
const TODAY = new Date(Date.UTC(2026, 11, 7, 9, 41))
/** When Tomás asked for the approval in the preview. */
const ASKED = new Date(Date.UTC(2026, 11, 4, 16, 20))

const FIELD_LABELS: Record<keyof ProfileValues, string> = {
  photo: "photo",
  color: "initials color",
  name: "name",
  email: "email",
  title: "title",
  timeZone: "time zone",
  dateFormat: "date format",
  clock: "clock",
}

const PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"]
const PHOTO_LIMIT = 4 * 1024 * 1024
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Surfaces for the preview and the save bar, in both themes. */
const TOKENS =
  "[--wash:var(--hui-color-background-neutral-primary)] [--stage:var(--hui-color-background-neutral-primary)] [--raised:var(--hui-color-background-base-primary)] [--inset:var(--hui-color-background-neutral-primary)] [--rule:var(--hui-color-border-base-primary)] dark:[--stage:var(--hui-color-background-base-secondary)] dark:[--inset:var(--hui-color-background-neutral-secondary)] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:[--raised:var(--hui-color-background-neutral-primary)] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)]"
const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const DANGER = "text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
const CONTROL = "w-64 max-sm:w-full"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

function formatDay(date: Date, format: DateFormat, timeZone: string) {
  if (format === "long") {
    return new Intl.DateTimeFormat("en-GB", { timeZone, day: "numeric", month: "long", year: "numeric" }).format(date)
  }
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(date)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
  const [day, month, year] = [get("day"), get("month"), get("year")]
  if (format === "day-month") return `${day}/${month}/${year}`
  if (format === "month-day") return `${month}/${day}/${year}`
  return `${year}-${month}-${day}`
}

function formatTime(date: Date, timeZone: string, clock: ClockFormat) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: clock === "24" ? "2-digit" : "numeric",
    minute: "2-digit",
    hourCycle: clock === "24" ? "h23" : "h12",
  }).format(date)
}

function offsetLabel(date: Date, timeZone: string) {
  const part = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "shortOffset" })
    .formatToParts(date)
    .find((item) => item.type === "timeZoneName")
  return part?.value === "GMT" ? "GMT+0" : (part?.value ?? "")
}

const noop = () => () => {}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

interface SettingsProfileProps {
  /** The saved profile. Edits are held until Save. */
  profile?: ProfileValues
  timeZones?: TimeZoneOption[]
  /** Other approvers shown beside you in the preview. */
  colleagues?: Colleague[]
  /** The document named in the preview. */
  documentName?: string
  /** Who asked for your approval in the preview. */
  requester?: string
  /** The moment the preview, clock, and date examples show. */
  now?: Date
  /** Saves the changed values. Resolve when the server has them. */
  onSave?: (values: ProfileValues) => Promise<void> | void
  /** Sends a confirmation link to a new email address. */
  onVerifyEmail?: (email: string) => Promise<void> | void
  className?: string
}

export function SettingsProfile({
  profile = DEFAULT_PROFILE,
  timeZones = TIME_ZONES,
  colleagues = COLLEAGUES,
  documentName = "Harrow MSA v4",
  requester = "Tomás Aller",
  now = TODAY,
  onSave,
  onVerifyEmail,
  className,
}: SettingsProfileProps) {
  const titleId = React.useId()
  const id = React.useId()
  const formId = `${id}-form`
  const fileRef = React.useRef<HTMLInputElement>(null)
  const urlsRef = React.useRef<string[]>([])
  const [saved, setSaved] = React.useState<ProfileValues>(profile)
  const [draft, setDraft] = React.useState<ProfileValues>(profile)
  /** What Save replaced, so Undo can put it back. */
  const [previous, setPrevious] = React.useState<ProfileValues | null>(null)
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "restored">("idle")
  const [failure, setFailure] = React.useState<string | null>(null)
  const [showSaved, setShowSaved] = React.useState(false)
  const [pendingEmail, setPendingEmail] = React.useState<string | null>(null)
  const [resending, setResending] = React.useState(false)
  const [resendError, setResendError] = React.useState(false)
  const [resent, setResent] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const [photoProblem, setPhotoProblem] = React.useState<string | null>(null)
  const mod = React.useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl "),
    () => "⌘",
  )

  React.useEffect(() => {
    const urls = urlsRef.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  React.useEffect(() => {
    if (status !== "saved" && status !== "restored") return
    const timer = window.setTimeout(() => {
      setStatus("idle")
      setPrevious(null)
      setFailure(null)
    }, status === "saved" ? 6000 : 2400)
    return () => window.clearTimeout(timer)
  }, [status])

  const changed = (Object.keys(draft) as (keyof ProfileValues)[]).filter((key) => draft[key] !== saved[key])
  const isChanged = (key: keyof ProfileValues) => changed.includes(key)
  const nameProblem = draft.name.trim() === "" ? "Add the name people know you by." : null
  const emailProblem = !EMAIL_PATTERN.test(draft.email.trim()) ? "Enter an email address like ines@harrow.co." : null
  const problem = nameProblem ?? emailProblem
  const dirty = changed.length > 0
  const barVisible = dirty || status !== "idle"

  const set = <K extends keyof ProfileValues>(key: K, value: ProfileValues[K]) => {
    setFailure(null)
    if (status === "saved" || status === "restored") setStatus("idle")
    setShowSaved(false)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const store = async (values: ProfileValues) => {
    if (onSave) await onSave(values)
    else await new Promise((resolve) => window.setTimeout(resolve, 700))
  }

  const save = async () => {
    if (!dirty || problem || status === "saving") return
    setFailure(null)
    setStatus("saving")
    const next = { ...draft, name: draft.name.trim(), title: draft.title.trim(), email: draft.email.trim() }
    try {
      await store(next)
    } catch {
      setFailure("Your profile wasn’t saved. Try again.")
      setStatus("idle")
      return
    }
    // Keep the active address until the new one is confirmed. Never mutate
    // the object the host app received in onSave.
    const emailChanged = next.email !== saved.email
    const committed = emailChanged ? { ...next, email: saved.email } : next
    if (emailChanged) {
      try {
        await onVerifyEmail?.(next.email)
      } catch {
        setSaved(committed)
        setFailure("Other changes saved. Try again to send the email link.")
        setStatus("idle")
        return
      }
      setPendingEmail(next.email)
      setResendError(false)
      setResent(false)
    }
    setPrevious(saved)
    setSaved(committed)
    // A slow response must not erase edits made after submission.
    setDraft((current) => {
      if (current === draft) return committed
      return {
        ...current,
        name: current.name === draft.name ? committed.name : current.name,
        title: current.title === draft.title ? committed.title : current.title,
        email: current.email === draft.email ? committed.email : current.email,
      }
    })
    setShowSaved(false)
    setStatus("saved")
  }

  const undo = async () => {
    if (!previous || status === "saving") return
    setFailure(null)
    setStatus("saving")
    try {
      await store(previous)
    } catch {
      setFailure("Couldn’t undo those changes. Try again.")
      setStatus("saved")
      return
    }
    setPendingEmail(null)
    setSaved(previous)
    setDraft((current) => current === draft ? previous : current)
    setPrevious(null)
    setStatus("restored")
  }

  const discard = () => {
    setFailure(null)
    setDraft(saved)
    setShowSaved(false)
    setPhotoProblem(null)
    setStatus("idle")
  }

  const saveRef = React.useRef(save)
  React.useEffect(() => {
    saveRef.current = save
  })
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault()
        void saveRef.current()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const takePhoto = (file: File | undefined) => {
    if (!file) return
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoProblem(`${file.name} isn't an image. Use a PNG, JPG, WebP, or GIF.`)
      return
    }
    if (file.size > PHOTO_LIMIT) {
      setPhotoProblem("That image is over 4 MB. Try a smaller one.")
      return
    }
    setPhotoProblem(null)
    const url = URL.createObjectURL(file)
    urlsRef.current.push(url)
    set("photo", url)
  }

  const chosenZone = timeZones.find((zone) => zone.value === draft.timeZone) ?? null
  const city = chosenZone?.label ?? draft.timeZone.split("/").pop()?.replace(/_/g, " ") ?? ""
  const shown = showSaved ? saved : draft

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "mx-auto w-full max-w-[72rem] px-5 pt-8 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-8 font-medium tracking-[-0.022em]" data-slot="page-title" id={titleId}>
          Profile
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          How you appear to Harrow Legal, and how Recto writes times for you.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <Preview
          asked={ASKED}
          changed={showSaved ? [] : changed}
          colleagues={colleagues}
          city={showSaved ? (timeZones.find((zone) => zone.value === saved.timeZone)?.label ?? city) : city}
          dirty={dirty}
          documentName={documentName}
          now={now}
          onShowSavedChange={setShowSaved}
          requester={requester}
          showSaved={showSaved}
          values={shown}
        />

        <form
          className="flex flex-col gap-12"
          id={formId}
          aria-busy={status === "saving" || undefined}
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void save()
          }}
        >
          <Group title="You">
            <div
              className={cn(
                "relative before:pointer-events-none before:absolute before:-inset-x-3 before:inset-y-1.5 before:rounded-[14px] before:bg-[var(--wash)] before:opacity-0 motion-safe:before:transition-opacity motion-safe:before:duration-150",
                dragging && "before:opacity-100",
              )}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
              }}
              onDragOver={(event) => {
                if (!event.dataTransfer.types.includes("Files")) return
                event.preventDefault()
                event.dataTransfer.dropEffect = "copy"
                setDragging(true)
              }}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                takePhoto(event.dataTransfer.files[0])
              }}
            >
              <Row
                changed={isChanged("photo") || isChanged("color")}
                control={
                  <div className="flex flex-wrap items-center gap-5">
                    <input
                      accept={PHOTO_TYPES.join(",")}
                      aria-hidden="true"
                      className="hidden"
                      onChange={(event) => {
                        takePhoto(event.target.files?.[0])
                        event.target.value = ""
                      }}
                      ref={fileRef}
                      tabIndex={-1}
                      type="file"
                    />
                    <button
                      aria-describedby={`${id}-photo-hint`}
                      aria-label={draft.photo ? "Replace photo" : "Upload a photo"}
                      className={cn(
                        "group relative shrink-0 cursor-pointer rounded-full",
                        FOCUS,
                        dragging &&
                          "outline-[1.5px] outline-offset-4 outline-dashed outline-[var(--hui-color-border-accent-emphasis)]",
                      )}
                      onClick={() => fileRef.current?.click()}
                      type="button"
                    >
                      <Avatar color={draft.color} shape="full" size="8" variant="soft">
                        {draft.photo && <AvatarImage alt="" src={draft.photo} />}
                        <AvatarFallback>{initials(draft.name)}</AvatarFallback>
                      </Avatar>
                      <span
                        aria-hidden="true"
                        className="absolute -end-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full bg-[var(--raised)] text-[var(--hui-color-foreground-base-secondary)] shadow-[var(--float)] group-hover:text-[var(--hui-color-foreground-base-primary)]"
                      >
                        <ImageUp className="size-3.5" />
                      </span>
                    </button>
                    {draft.photo ? (
                      <div className="flex items-center gap-1">
                        <Button onClick={() => fileRef.current?.click()} size="sm" type="button" variant="outline">
                          Replace
                        </Button>
                        <Button onClick={() => set("photo", null)} size="sm" type="button" variant="ghost">
                          Use initials
                        </Button>
                      </div>
                    ) : (
                      <RadioGroup
                        aria-label="Initials color"
                        className="flex flex-row flex-wrap gap-2"
                        onValueChange={(next) => set("color", next as InitialsColor)}
                        value={draft.color}
                      >
                        {COLORS.map((color) => (
                          <label
                            className="relative cursor-pointer rounded-full group/swatch has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-4"
                            key={color.value}
                          >
                            <Avatar aria-hidden="true" color={color.value} shape="full" size="3" variant="soft">
                              <AvatarFallback />
                            </Avatar>
                            <Check aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-4 text-[var(--hui-color-foreground-base-primary)] group-has-data-checked/swatch:block" />
                            <Radio
                              aria-label={color.label}
                              className="absolute inset-0 size-full opacity-0"
                              value={color.value}
                            />
                          </label>
                        ))}
                      </RadioGroup>
                    )}
                  </div>
                }
                description={
                  <span id={`${id}-photo-hint`}>
                    {dragging
                      ? "Drop the image to use it as your photo."
                      : draft.photo
                        ? "Square images look best. PNG, JPG, WebP, or GIF up to 4 MB."
                        : (
                          <>
                            <span className="pointer-coarse:hidden">Drop an image here, or pick a color for your initials.</span>
                            <span className="hidden pointer-coarse:inline">Tap the circle to add a photo, or pick a color for your initials.</span>
                          </>
                        )}
                  </span>
                }
                label="Photo"
              >
                <div aria-live="polite">
                  {photoProblem && (
                    <p className={cn(DANGER, "mt-3")} role="alert">
                      {photoProblem}
                    </p>
                  )}
                </div>
              </Row>
            </div>

            <Row
              changed={isChanged("name")}
              control={
                <div className={cn(CONTROL, "flex flex-col gap-1.5")}>
                  <Input
                    aria-describedby={nameProblem ? `${id}-name-error` : undefined}
                    aria-invalid={nameProblem ? true : undefined}
                    autoComplete="name"
                    id={`${id}-name`}
                    maxLength={60}
                    onChange={(event) => set("name", event.target.value)}
                    value={draft.name}
                  />
                  {nameProblem && (
                    <p className={DANGER} id={`${id}-name-error`}>
                      {nameProblem}
                    </p>
                  )}
                </div>
              }
              label="Name"
              labelFor={`${id}-name`}
            />

            <Row
              changed={isChanged("title")}
              control={
                <Input
                  autoComplete="organization-title"
                  className={CONTROL}
                  id={`${id}-title`}
                  maxLength={40}
                  onChange={(event) => set("title", event.target.value)}
                  placeholder="Legal lead"
                  value={draft.title}
                />
              }
              description="Shown beside your name on approvals and in the approver list."
              label="Title"
              labelFor={`${id}-title`}
            />

            <Row
              changed={isChanged("email")}
              control={
                <div className={cn(CONTROL, "flex flex-col gap-1.5")}>
                  <Input
                    aria-describedby={emailProblem ? `${id}-email-error` : undefined}
                    aria-invalid={emailProblem ? true : undefined}
                    autoComplete="email"
                    id={`${id}-email`}
                    onChange={(event) => set("email", event.target.value)}
                    type="email"
                    value={draft.email}
                  />
                  {emailProblem && (
                    <p className={DANGER} id={`${id}-email-error`}>
                      {emailProblem}
                    </p>
                  )}
                </div>
              }
              description={
                isChanged("email") && !emailProblem
                  ? "We'll send a link to the new address. It changes once you open it."
                  : "Where approval requests and sign-in links go."
              }
              label="Email"
              labelFor={`${id}-email`}
            >
              <div aria-live="polite">
                {pendingEmail && (
                  <div className="mt-4 flex items-start gap-3 rounded-[12px] bg-[var(--wash)] px-4 py-3">
                    <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                      <div className="flex min-w-[min(100%,16rem)] flex-1 flex-col">
                        <p className="text-sm leading-5">
                          Check <span className="font-medium break-all">{pendingEmail}</span> to confirm.
                        </p>
                        <p className={SECONDARY}>
                          {resendError && <span role="alert" className="block text-[var(--hui-color-foreground-danger-primary)]">Couldn’t send the link. Try again.</span>}
                          {resent ? "Sent again. The link works for 24 hours." : `Until then, links go to ${saved.email}.`}
                        </p>
                      </div>
                      <div className="-me-2 flex gap-1 max-sm:-ms-2.5">
                        <Button
                          disabled={resent || resending || status === "saving"}
                          onClick={async () => {
                            setResending(true)
                            setResendError(false)
                            try {
                              await onVerifyEmail?.(pendingEmail)
                              setResent(true)
                            } catch {
                              setResendError(true)
                            } finally {
                              setResending(false)
                            }
                          }}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          {resending ? "Sending…" : resent ? "Link sent" : "Send again"}
                        </Button>
                        <Button disabled={resending} onClick={() => setPendingEmail(null)} size="sm" type="button" variant="ghost">
                          Cancel change
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Row>
          </Group>

          <Group title="Time and dates">
            <Row
              changed={isChanged("timeZone")}
              control={
                <div className={CONTROL}>
                  <Combobox
                    items={timeZones}
                    onValueChange={(next: TimeZoneOption | null) => {
                      if (next) set("timeZone", next.value)
                    }}
                    value={chosenZone}
                  >
                    <ComboboxInput id={`${id}-zone`} placeholder="Search cities" />
                    <ComboboxPopup>
                      <ComboboxEmpty>No city by that name. Try a nearby one.</ComboboxEmpty>
                      <ComboboxList>
                        {(zone: TimeZoneOption) => (
                          <ComboboxItem key={zone.value} value={zone}>
                            <span className="flex w-full items-center justify-between gap-4">
                              {zone.label}
                              <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                                {formatTime(now, zone.value, draft.clock)}
                              </span>
                            </span>
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxPopup>
                  </Combobox>
                </div>
              }
              description={
                <span className="tabular-nums">
                  It&apos;s {formatTime(now, draft.timeZone, draft.clock)} in {city} now, {offsetLabel(now, draft.timeZone)}.
                  Due dates follow this.
                </span>
              }
              label="Time zone"
              labelFor={`${id}-zone`}
            >
              <WorkingHours colleagues={colleagues} now={now} values={draft} />
            </Row>

            <Row
              changed={isChanged("dateFormat")}
              control={
                <Select
                  items={DATE_FORMATS}
                  onValueChange={(next) => {
                    if (next) set("dateFormat", next as DateFormat)
                  }}
                  value={draft.dateFormat}
                >
                  <SelectTrigger aria-labelledby={`${id}-format`} className={CONTROL}>
                    <SelectValue>
                      <span className="tabular-nums">{formatDay(now, draft.dateFormat, draft.timeZone)}</span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {DATE_FORMATS.map((format) => (
                      <SelectItem key={format.value} value={format.value}>
                        <span className="flex flex-col py-0.5">
                          <span className="tabular-nums">{formatDay(now, format.value, draft.timeZone)}</span>
                          <span className="text-xs leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                            {format.label}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              }
              description="How dates read on documents, reminders, and the audit trail."
              label="Date format"
              labelId={`${id}-format`}
            />

            <Row
              changed={isChanged("clock")}
              control={
                <ToggleGroup
                  aria-labelledby={`${id}-clock`}
                  className={cn(CONTROL, "border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1")}
                  onValueChange={(next: string[]) => {
                    if (next[0]) set("clock", next[0] as ClockFormat)
                  }}
                  value={[draft.clock]}
                >
                  <Toggle aria-label="24-hour" className="tabular-nums" value="24">
                    {formatTime(now, draft.timeZone, "24")}
                  </Toggle>
                  <Toggle aria-label="12-hour" className="tabular-nums" value="12">
                    {formatTime(now, draft.timeZone, "12")}
                  </Toggle>
                </ToggleGroup>
              }
              label="Clock"
              labelId={`${id}-clock`}
            />
          </Group>

        </form>
      </div>

      <SaveBar
        failure={failure}
        changed={changed}
        formId={formId}
        dirty={dirty}
        mod={mod}
        onDiscard={discard}
        onUndo={() => void undo()}
        problem={problem}
        status={status}
        canUndo={previous !== null}
        visible={barVisible}
      />
    </section>
  )
}

/** Where your name, title, photo and times show up for other people. */
function Preview({
  values,
  changed,
  dirty,
  showSaved,
  onShowSavedChange,
  colleagues,
  documentName,
  requester,
  city,
  now,
  asked,
}: {
  values: ProfileValues
  changed: (keyof ProfileValues)[]
  dirty: boolean
  showSaved: boolean
  onShowSavedChange: (next: boolean) => void
  colleagues: Colleague[]
  documentName: string
  requester: string
  city: string
  now: Date
  asked: Date
}) {
  const headingId = React.useId()
  const has = (...keys: (keyof ProfileValues)[]) => keys.some((key) => changed.includes(key))
  const name = values.name.trim() || "Your name"
  const title = values.title.trim()
  const stamp = (date: Date) =>
    `${formatDay(date, values.dateFormat, values.timeZone)}, ${formatTime(date, values.timeZone, values.clock)}`

  return (
    <figure aria-labelledby={headingId} className="rounded-[18px] bg-[var(--stage)] p-3 lg:sticky lg:top-6 lg:order-2">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2 ps-2 pe-0.5 pb-2.5">
        <figcaption className="flex flex-col">
          <span className="text-[13px] leading-5 font-medium" id={headingId}>
            How you show up
          </span>
        </figcaption>
        {dirty && (
          <ToggleGroup
            aria-label="Show in preview"
            className="border-0 bg-transparent p-0 shadow-none"
            onValueChange={(next: string[]) => {
              if (next[0]) onShowSavedChange(next[0] === "saved")
            }}
            size="sm"
            value={[showSaved ? "saved" : "edited"]}
          >
            <Toggle value="saved">Saved</Toggle>
            <Toggle value="edited">Edited</Toggle>
          </ToggleGroup>
        )}
      </div>

      <div className="grid gap-3 md:max-lg:grid-cols-[minmax(0,1fr)_17rem]">
        <article
          aria-label={`${documentName}, approval`}
          className="flex flex-col rounded-[12px] bg-[var(--raised)] p-4 shadow-[var(--card)] sm:p-5"
        >
          <div className="flex items-center gap-2.5">
            <FileText aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
            <p className="min-w-0 flex-1 truncate text-sm leading-5 font-medium">{documentName}</p>
          </div>

          <ol className="mt-5 flex flex-col gap-5">
            <li className="relative flex gap-3 after:absolute after:start-[13.5px] after:top-8 after:-bottom-4 after:w-px after:bg-[var(--rule)]">
              <Avatar aria-hidden="true" className="[--fallback-font-size:10px]" color="gold" shape="full" size="4" variant="soft">
                <AvatarFallback>{initials(requester)}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col pt-0.5">
                <p className="text-[13px] leading-5">
                  <span className="font-medium">{requester}</span>{" "}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">asked you to approve</span>
                </p>
                <p className={cn(SECONDARY, "tabular-nums")}>
                  <Changed on={has("dateFormat", "clock", "timeZone")}>{stamp(asked)}</Changed>
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <You size="4" values={values} changed={has("photo", "color", "name")} />
              <div className="flex min-w-0 flex-1 flex-col pt-0.5">
                <p className="text-[13px] leading-5">
                  <Changed className="font-medium" on={has("name")}>
                    {name}
                  </Changed>
                  {title && (
                    <span className="text-[var(--hui-color-foreground-base-secondary)]">
                      {" · "}
                      <Changed on={has("title")}>{title}</Changed>
                    </span>
                  )}
                </p>
                <p className={cn(SECONDARY, "tabular-nums")}>
                  Approved <Changed on={has("dateFormat", "clock", "timeZone")}>{stamp(now)}</Changed>
                </p>
                <p className="mt-2.5 rounded-[10px] bg-[var(--inset)] px-3 py-2 text-[13px] leading-5 text-pretty">
                  Clause 7.2 reads fine now. Approving for Legal.
                </p>
              </div>
            </li>
          </ol>
        </article>

        <div
          aria-label="Approver list"
          className="flex flex-col rounded-[12px] bg-[var(--raised)] p-1.5 shadow-[var(--card)]"
          role="group"
        >
          <p className={cn(SECONDARY, "px-2.5 pt-1.5 pb-1.5")}>Choose an approver</p>
          <ul className="flex flex-col gap-0.5">
            <li className="flex items-center gap-2.5 rounded-[8px] bg-[var(--inset)] px-2.5 py-2">
              <You size="4" values={values} changed={has("photo", "color", "name")} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] leading-5 font-medium">
                  <Changed on={has("name")}>{name}</Changed>
                </span>
                <span className={cn(SECONDARY, "truncate")}>
                  {title ? <Changed on={has("title")}>{title}</Changed> : "No title"}
                </span>
              </div>
              <span className="flex shrink-0 flex-col items-end text-[13px] leading-5 tabular-nums">
                <Changed on={has("clock", "timeZone")}>{formatTime(now, values.timeZone, values.clock)}</Changed>
                <span className="text-[var(--hui-color-foreground-base-secondary)]">
                  <Changed on={has("timeZone")}>{city}</Changed>
                </span>
              </span>
            </li>
            {colleagues.map((person) => (
              <li className="flex items-center gap-2.5 px-2.5 py-2" key={person.name}>
                <Avatar aria-hidden="true" className="[--fallback-font-size:10px]" color={person.color} shape="full" size="4" variant="soft">
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[13px] leading-5 font-medium">{person.name}</span>
                  <span className={cn(SECONDARY, "truncate")}>{person.title}</span>
                </div>
                <span className="flex shrink-0 flex-col items-end text-[13px] leading-5 tabular-nums">
                  {formatTime(now, person.timeZone, values.clock)}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">{person.city}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  )
}

function You({
  values,
  size,
  changed,
}: {
  values: ProfileValues
  size: "4" | "8"
  changed: boolean
}) {
  return (
    <Avatar
      aria-hidden="true"
      className={cn(
        "motion-safe:transition-shadow motion-safe:duration-200",
        size === "4" && "[--fallback-font-size:10px]",
        changed && "shadow-[0_0_0_2px_var(--raised),0_0_0_3.5px_var(--hui-color-border-base-tertiary)]",
      )}
      color={values.color}
      shape="full"
      size={size}
      variant="soft"
    >
      {values.photo && <AvatarImage alt="" src={values.photo} />}
      <AvatarFallback>{initials(values.name)}</AvatarFallback>
    </Avatar>
  )
}

/** Marks a piece of the preview that an unsaved edit changed. */
function Changed({ on, className, children }: { on: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "decoration-[1.5px] underline-offset-[3px] motion-safe:transition-[text-decoration-color] motion-safe:duration-200",
        on ? "underline decoration-[var(--hui-color-border-accent-emphasis)]" : "decoration-transparent",
        className,
      )}
    >
      {children}
    </span>
  )
}

function SaveBar({
  failure,
  changed,
  dirty,
  problem,
  status,
  visible,
  canUndo,
  mod,
  formId,
  onDiscard,
  onUndo,
}: {
  failure: string | null
  changed: (keyof ProfileValues)[]
  dirty: boolean
  problem: string | null
  status: "idle" | "saving" | "saved" | "restored"
  visible: boolean
  canUndo: boolean
  mod: string
  formId: string
  onDiscard: () => void
  onUndo: () => void
}) {
  const saving = status === "saving"
  const message =
    changed.length === 1
      ? `Your ${FIELD_LABELS[changed[0]]} isn't saved`
      : changed.length === 2 && changed.includes("photo") && changed.includes("color")
        ? "Your photo isn't saved"
        : `${plural(changed.length, "unsaved change")}`

  return (
    <div
      aria-hidden={!visible || undefined}
      className={cn(
        "sticky bottom-5 z-10 mt-8 flex justify-center motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out",
        !visible && "pointer-events-none invisible translate-y-2 opacity-0",
      )}
      inert={!visible || undefined}
    >
      <div className="flex min-h-13 w-full max-w-[440px] flex-wrap items-center gap-2 rounded-[14px] bg-[var(--raised)] py-2 ps-4 pe-2 shadow-[var(--float)]">
        <p className="flex min-w-0 flex-1 items-center gap-2.5 text-[13px] leading-5 max-sm:basis-full max-sm:pt-1" role="status">
          {failure ? (
            <span className="text-[var(--hui-color-foreground-danger-primary)]">{failure}</span>
          ) : dirty && !saving ? (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  problem
                    ? "bg-[var(--hui-color-foreground-danger-primary)]"
                    : "bg-[var(--hui-color-background-accent-emphasis)]",
                )}
              />
              <span className="tabular-nums">{problem ? "Fix the field above to save" : message}</span>
            </>
          ) : saving ? (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">Saving your profile</span>
          ) : status === "saved" ? (
            <>
              <Check aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]" />
              Saved
            </>
          ) : status === "restored" ? (
            <>
              <Check aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
              Put back as it was
            </>
          ) : null}
        </p>
        {dirty || saving ? (
          <>
            <Button className="ms-auto" disabled={saving} onClick={onDiscard} size="sm" type="button" variant="link">
              Discard
            </Button>
            <Button
              aria-busy={saving || undefined}
              aria-keyshortcuts="Meta+S Control+S"
              disabled={!!problem || saving}
              form={formId}
              size="sm"
              type="submit"
            >
              {saving && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
              {saving ? "Saving" : "Save"}
              {!saving && (
                <kbd aria-hidden="true" className="font-sans text-[13px] opacity-55 max-sm:hidden">
                  {mod}S
                </kbd>
              )}
            </Button>
          </>
        ) : status === "saved" && canUndo ? (
          <Button onClick={onUndo} size="sm" type="button" variant="ghost">
            Undo
          </Button>
        ) : null}
      </div>
    </div>
  )
}

/** The hour of the day, with minutes as a fraction, at `date` in `timeZone`. */
function hourIn(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return get("hour") + get("minute") / 60
}

const WORK_START = 9
const WORK_END = 18

/** Pieces of [start, end) on a 24-hour track, split where they wrap past midnight. */
function spans(start: number, end: number): [number, number][] {
  const a = ((start % 24) + 24) % 24
  const b = a + (end - start)
  return b <= 24 ? [[a, b]] : [[a, 24], [0, b - 24]]
}

function overlap(a: [number, number][], b: [number, number][]) {
  const result: [number, number][] = []
  for (const [a0, a1] of a) for (const [b0, b1] of b) {
    const lo = Math.max(a0, b0)
    const hi = Math.min(a1, b1)
    if (hi > lo) result.push([lo, hi])
  }
  return result
}

function hours(count: number) {
  const rounded = Math.round(count * 2) / 2
  return `${rounded % 1 === 0 ? rounded : rounded.toFixed(1)} ${rounded === 1 ? "hour" : "hours"}`
}

/**
 * Your working day against each approver's, drawn in your own time zone, so a
 * change of zone shows at once how much of the day you share with them.
 */
function WorkingHours({
  values,
  colleagues,
  now,
}: {
  values: ProfileValues
  colleagues: Colleague[]
  now: Date
}) {
  const mine = hourIn(now, values.timeZone)
  const myHours = spans(WORK_START, WORK_END)
  const rows = colleagues.map((person) => {
    let shift = hourIn(now, person.timeZone) - mine
    if (shift > 12) shift -= 24
    if (shift < -12) shift += 24
    const theirs = spans(WORK_START - shift, WORK_END - shift)
    const shared = overlap(myHours, theirs)
    const together = shared.reduce((sum, [lo, hi]) => sum + hi - lo, 0)
    return { person, theirs, shared, together }
  })
  const pct = (hour: number) => `${(hour / 24) * 100}%`
  const label = (hour: number) => {
    const text = formatTime(new Date(Date.UTC(2026, 0, 1, hour)), "UTC", values.clock)
    return values.clock === "12" ? text.replace(":00", "") : text
  }

  const track = (
    pieces: [number, number][],
    tone: string,
    highlight?: [number, number][],
  ) => (
    <div className="relative h-4 rounded-[4px] bg-[var(--raised)]">
      {pieces.map(([lo, hi]) => (
        <span
          key={`${lo}-${hi}`}
          className={cn("absolute inset-y-0 rounded-[4px] motion-safe:transition-[left,width] motion-safe:duration-300", tone)}
          style={{ left: pct(lo), width: pct(hi - lo) }}
        />
      ))}
      {highlight?.map(([lo, hi]) => (
        <span
          key={`h-${lo}-${hi}`}
          className="absolute inset-y-0 rounded-[4px] bg-[var(--hui-color-foreground-base-primary)] motion-safe:transition-[left,width] motion-safe:duration-300"
          style={{ left: pct(lo), width: pct(hi - lo) }}
        />
      ))}
    </div>
  )

  return (
    <figure className="mt-5 rounded-[14px] bg-[var(--stage)] p-4 sm:p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-[13px] leading-5 font-medium">Your working day against your approvers&apos;</span>
      </figcaption>
      <div className="relative mt-4 flex flex-col gap-2.5">
        {[{ key: "you", who: <><You changed={false} size="4" values={values} /><span className="truncate">You</span></>, bar: track(myHours, "bg-[var(--hui-color-foreground-base-primary)]") },
          ...rows.map(({ person, theirs, shared }) => ({
            key: person.name,
            who: (
              <>
                <Avatar aria-hidden="true" className="[--fallback-font-size:10px]" color={person.color} shape="full" size="4" variant="soft">
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
                <span className="truncate">{person.name.split(" ")[0]}</span>
              </>
            ),
            bar: track(theirs, "bg-[var(--hui-color-border-base-tertiary)] dark:bg-[rgb(255_255_255/0.2)]", shared),
          })),
        ].map((row) => (
          <div key={row.key} className="flex items-center gap-3">
            <span className="flex w-[5.5rem] shrink-0 items-center gap-2 text-[13px] leading-5">{row.who}</span>
            <div className="min-w-0 flex-1">{row.bar}</div>
          </div>
        ))}
        <div className="flex gap-3">
          <span className="w-[5.5rem] shrink-0" />
          <span aria-hidden="true" className="relative h-4 min-w-0 flex-1 text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
            {[0, 6, 12, 18].map((hour) => (
              <span
                key={hour}
                className={cn("absolute", hour > 0 && "-translate-x-1/2", hour % 12 !== 0 && "max-sm:hidden")}
                style={{ left: pct(hour) }}
              >
                {label(hour)}
              </span>
            ))}
            <span className="absolute right-0">{label(0)}</span>
          </span>
        </div>
        {/* Now, as a rule through every track */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-[6.25rem] end-0 -top-1.5 bottom-5">
          <span
            className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-[var(--hui-color-background-accent-emphasis)] motion-safe:transition-[left] motion-safe:duration-300"
            style={{ left: pct(mine) }}
          />
        </div>
      </div>
      <p className={cn("mt-3 tabular-nums", SECONDARY)} aria-live="polite">
        {rows
          .map(({ person, together }) =>
            together > 0
              ? `${hours(together)} with ${person.name.split(" ")[0]}`
              : `no shared hours with ${person.name.split(" ")[0]}`,
          )
          .join(", ")
          .replace(/^./, (letter) => letter.toUpperCase())}
        , {WORK_START}:00 to {WORK_END}:00 where each of you is.
      </p>
    </figure>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} className="flex flex-col">
      <h3 className="pb-3 text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading" id={headingId}>
        {title}
      </h3>
      <div className="border-t-[0.5px] border-[var(--rule)] [&>*+*]:border-t-[0.5px] [&>*+*]:border-[var(--rule)]">
        {children}
      </div>
    </section>
  )
}

/** One setting: what it is on the left, its control on the right. */
function Row({
  label,
  description,
  control,
  changed = false,
  labelFor,
  labelId,
  children,
}: {
  label: string
  description?: React.ReactNode
  control: React.ReactNode
  changed?: boolean
  labelFor?: string
  labelId?: string
  children?: React.ReactNode
}) {
  const Label = labelFor ? "label" : "span"
  return (
    <div className="relative py-5">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <div className="flex min-w-[min(100%,15rem)] flex-1 flex-col gap-0.5">
          <Label
            className="flex items-center gap-2 text-sm leading-5 font-medium tracking-[-0.006em]"
            htmlFor={labelFor}
            id={labelId}
          >
            {label}
            {changed && (
              <span className="inline-flex shrink-0">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--hui-color-background-accent-emphasis)]" />
                <span className="sr-only">(not saved)</span>
              </span>
            )}
          </Label>
          {description && <p className={cn("max-w-[46ch] text-pretty", SECONDARY)}>{description}</p>}
        </div>
        <div className="flex min-w-0 shrink-0 items-center max-sm:w-full">{control}</div>
      </div>
      {children}
    </div>
  )
}

export type { SettingsProfileProps, ProfileValues, TimeZoneOption, Colleague, DateFormat, ClockFormat, InitialsColor }

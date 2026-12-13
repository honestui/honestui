"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { Bell, Check, Clock, LoaderCircle, Mail, Moon, Slack } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Switch } from "@/registry/default/ui/switch"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

type Channel = "email" | "slack" | "app"
type AvatarColor = "iris" | "gold" | "pink" | "cyan" | "purple" | "grass" | "sky" | "neutral"

interface NotificationEvent {
  id: string
  name: string
  description: string
  /** The heading the event sits under. */
  group: string
}

/** Something that will happen tomorrow, used to draw the preview. */
interface UpcomingNotification {
  id: string
  /** Minutes after midnight tomorrow, such as 410 for 06:50. */
  at: number
  /** The event id it belongs to. */
  event: string
  /** Who caused it. Leave out for reminders Recto sends itself. */
  from?: { name: string; color: AvatarColor }
  /** What happened, written to follow the person's first name. */
  text: string
}

interface QuietHours {
  enabled: boolean
  /** When quiet hours begin, in minutes after midnight. */
  start: number
  /** When notifications resume, in minutes after midnight. */
  end: number
  /** The days quiet hours apply to. 0 is Monday. */
  days: number[]
}

interface NotificationSettingsValue {
  channels: Record<string, Channel[]>
  quietHours: QuietHours
}

const CHANNELS: { id: Channel; label: string; icon: typeof Mail }[] = [
  { id: "email", label: "Email", icon: Mail },
  { id: "slack", label: "Slack", icon: Slack },
  { id: "app", label: "Recto", icon: Bell },
]

const EVENTS: NotificationEvent[] = [
  {
    id: "approval-requested",
    group: "Waiting on you",
    name: "Approval requested",
    description: "Someone needs your sign-off on a document.",
  },
  {
    id: "due-soon",
    group: "Waiting on you",
    name: "Due within a day",
    description: "A review you owe is due in the next 24 hours.",
  },
  {
    id: "mentioned",
    group: "Waiting on you",
    name: "Mentioned",
    description: "Someone writes @Ines in a comment or a reply.",
  },
  {
    id: "changes-requested",
    group: "Documents you sent",
    name: "Changes requested",
    description: "An approver sends one of your documents back with notes.",
  },
  {
    id: "approved",
    group: "Documents you sent",
    name: "Fully approved",
    description: "Your document has every approval it needs.",
  },
  {
    id: "signed",
    group: "Documents you sent",
    name: "Signed",
    description: "The other side signs one of your documents.",
  },
]

const DEFAULT_SETTINGS: NotificationSettingsValue = {
  channels: {
    "approval-requested": ["email", "slack", "app"],
    "due-soon": ["email", "app"],
    mentioned: ["slack", "app"],
    "changes-requested": ["email", "app"],
    approved: ["app"],
    signed: [],
  },
  quietHours: { enabled: true, start: 19 * 60, end: 8 * 60, days: [0, 1, 2, 3, 4] },
}

const TOMORROW: UpcomingNotification[] = [
  {
    id: "tidewater",
    at: 6 * 60 + 50,
    event: "approval-requested",
    from: { name: "Tomás Aller", color: "gold" },
    text: "asks you to approve Tidewater renewal 2027",
  },
  { id: "kiln", at: 9 * 60, event: "due-soon", text: "Kiln data processing addendum is due by 09:00 Wednesday" },
  {
    id: "msa",
    at: 11 * 60 + 20,
    event: "mentioned",
    from: { name: "Lena Fischer", color: "grass" },
    text: "mentioned you on Harrow MSA v4: “Can you look at 7.2 again?”",
  },
  {
    id: "pricing",
    at: 13 * 60 + 5,
    event: "changes-requested",
    from: { name: "Priya Nair", color: "pink" },
    text: "sent Q4 pricing policy back with 3 notes",
  },
  {
    id: "osprey",
    at: 16 * 60 + 45,
    event: "approved",
    from: { name: "Sam Okafor", color: "sky" },
    text: "gave Osprey Rail NDA its last approval",
  },
  {
    id: "alder",
    at: 17 * 60 + 30,
    event: "signed",
    from: { name: "Jonas Weck", color: "cyan" },
    text: "signed Alder & Co lease for Harrow",
  },
  {
    id: "nomen",
    at: 21 * 60 + 40,
    event: "mentioned",
    from: { name: "Mara Osei", color: "purple" },
    text: "mentioned you on Nomen brand guidelines",
  },
]

const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const DAY_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const DAY = 24 * 60
const STEP = 15
/** Quiet hours and open hours each stay at least this long. */
const MIN_SPAN = 3 * 60

/** Surfaces for the preview, the strip and the save bar, in both themes. */
const TOKENS =
  "[--wash:var(--hui-color-background-neutral-primary)] [--stage:var(--hui-color-background-neutral-primary)] [--raised:var(--hui-color-background-base-primary)] [--inset:var(--hui-color-background-neutral-primary)] [--rule:var(--hui-color-border-base-primary)] [--night:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_11%,var(--hui-color-background-base-primary))] [--day:var(--hui-color-background-base-primary)] dark:[--stage:var(--hui-color-background-base-secondary)] dark:[--inset:var(--hui-color-background-neutral-secondary)] dark:[--night:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_15%,var(--hui-color-background-base-primary))] dark:[--day:var(--hui-color-background-base-primary)] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:[--raised:var(--hui-color-background-neutral-primary)] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)]"
const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const CONTROL = "w-64 max-sm:w-full"

function clock(minutes: number) {
  const total = ((Math.round(minutes) % DAY) + DAY) % DAY
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`
}

/** How long from one time of day to the next, going forward past midnight. */
function span(from: number, to: number) {
  return (((to - from) % DAY) + DAY) % DAY
}

function hours(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (m === 0) return `${h} ${h === 1 ? "hour" : "hours"}`
  return `${h} h ${m} min`
}

function isQuiet(at: number, quiet: QuietHours, weekday: number) {
  if (!quiet.enabled || !quiet.days.includes(weekday)) return false
  return span(quiet.start, at) < span(quiet.start, quiet.end)
}

function dayList(days: number[]) {
  const sorted = [...days].sort((a, b) => a - b)
  if (sorted.length === 7) return "every day"
  if (sorted.join() === "0,1,2,3,4") return "weekdays"
  if (sorted.join() === "5,6") return "weekends"
  const runs: number[][] = []
  for (const day of sorted) {
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1] === day - 1) last.push(day)
    else runs.push([day])
  }
  return runs
    .map((run) => (run.length >= 3 ? `${DAY_SHORT[run[0]]}–${DAY_SHORT[run[run.length - 1]]}` : run.map((day) => DAY_SHORT[day]).join(", ")))
    .join(", ")
}

function channelWords(channels: Channel[]) {
  const names = CHANNELS.filter((channel) => channels.includes(channel.id)).map((channel) => channel.label)
  if (names.length <= 1) return names[0] ?? ""
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

function plural(count: number, word: string, many = `${word}s`) {
  return `${count} ${count === 1 ? word : many}`
}

const noop = () => () => {}

interface Arrival {
  item: UpcomingNotification
  channels: Channel[]
  /** Minutes after midnight tomorrow; past 1440 is the day after. */
  arrives: number
  held: boolean
}

/** Works out when and where each of tomorrow's notifications lands. */
function plan(upcoming: UpcomingNotification[], value: NotificationSettingsValue, weekday: number, slack: boolean) {
  const arrivals: Arrival[] = []
  const muted: UpcomingNotification[] = []
  for (const item of upcoming) {
    const channels = (value.channels[item.event] ?? []).filter((channel) => slack || channel !== "slack")
    if (channels.length === 0) {
      muted.push(item)
      continue
    }
    const held = isQuiet(item.at, value.quietHours, weekday)
    const arrives = held ? item.at + span(item.at, value.quietHours.end) : item.at
    arrivals.push({ item, channels, arrives, held })
  }
  arrivals.sort((a, b) => a.arrives - b.arrives || a.item.at - b.item.at)
  return { arrivals, muted }
}

interface SettingsNotificationsProps {
  events?: NotificationEvent[]
  /** The saved settings. Edits are held until Save. */
  defaultValue?: NotificationSettingsValue
  /** What is expected tomorrow, used for the preview and the dots on the day strip. */
  upcoming?: UpcomingNotification[]
  /** Tomorrow's weekday. 0 is Monday; the example's tomorrow is Tuesday 8 December. */
  tomorrowDay?: number
  tomorrowLabel?: string
  /** Where email goes. */
  email?: string
  /** The Slack workspace direct messages come from, or null when Slack isn't connected. */
  slackWorkspace?: string | null
  /** Saves the settings. Resolve when the server has them. */
  onSave?: (value: NotificationSettingsValue) => Promise<void> | void
  /** Connects or disconnects Slack. Without it the block flips the state locally. */
  onSlackChange?: (connected: boolean) => Promise<void> | void
  className?: string
}

export function SettingsNotifications({
  events = EVENTS,
  defaultValue = DEFAULT_SETTINGS,
  upcoming = TOMORROW,
  tomorrowDay = 1,
  tomorrowLabel = "Tuesday 8 December",
  email = "ines@harrow.co",
  slackWorkspace = "Harrow Legal",
  onSave,
  onSlackChange,
  className,
}: SettingsNotificationsProps) {
  const titleId = React.useId()
  const id = React.useId()
  const formId = `${id}-form`
  const [saved, setSaved] = React.useState(defaultValue)
  const [draft, setDraft] = React.useState(defaultValue)
  const [previous, setPrevious] = React.useState<NotificationSettingsValue | null>(null)
  const [status, setStatus] = React.useState<"idle" | "saving" | "saved" | "restored">("idle")
  const [failure, setFailure] = React.useState<string | null>(null)
  const [showSaved, setShowSaved] = React.useState(false)
  const [slack, setSlack] = React.useState(slackWorkspace !== null)
  const [slackBusy, setSlackBusy] = React.useState(false)
  const mod = React.useSyncExternalStore(
    noop,
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl "),
    () => "⌘",
  )

  React.useEffect(() => {
    if (status !== "saved" && status !== "restored") return
    const timer = window.setTimeout(() => {
      setStatus("idle")
      setPrevious(null)
      setFailure(null)
    }, status === "saved" ? 6000 : 2400)
    return () => window.clearTimeout(timer)
  }, [status])

  const sameChannels = (a: Channel[] = [], b: Channel[] = []) => a.length === b.length && a.every((item) => b.includes(item))
  const changedEvents = events.filter((event) => !sameChannels(draft.channels[event.id], saved.channels[event.id])).map((event) => event.id)
  const q = draft.quietHours
  const s = saved.quietHours
  const quietChanged = q.enabled !== s.enabled || q.start !== s.start || q.end !== s.end
  const daysChanged = q.days.length !== s.days.length || q.days.some((day) => !s.days.includes(day))
  const changedCount = changedEvents.length + (quietChanged ? 1 : 0) + (daysChanged ? 1 : 0)
  const dirty = changedCount > 0
  const barVisible = dirty || status !== "idle"

  const edit = (next: NotificationSettingsValue) => {
    setFailure(null)
    if (status === "saved" || status === "restored") setStatus("idle")
    setShowSaved(false)
    setDraft(next)
  }
  const setChannels = (event: string, channels: Channel[]) =>
    edit({
      ...draft,
      channels: { ...draft.channels, [event]: CHANNELS.map((item) => item.id).filter((item) => channels.includes(item)) },
    })
  const setQuiet = (patch: Partial<QuietHours>) => edit({ ...draft, quietHours: { ...draft.quietHours, ...patch } })

  const store = async (value: NotificationSettingsValue) => {
    if (onSave) await onSave(value)
    else await new Promise((resolve) => window.setTimeout(resolve, 700))
  }
  const save = async () => {
    if (!dirty || status === "saving") return
    setFailure(null)
    setStatus("saving")
    try {
      await store(draft)
    } catch {
      setFailure("Changes weren’t saved. Try again.")
      setStatus("idle")
      return
    }
    setPrevious(saved)
    setSaved(draft)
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
    setSaved(previous)
    setDraft((current) => current === draft ? previous : current)
    setPrevious(null)
    setStatus("restored")
  }
  const discard = () => {
    setFailure(null)
    setDraft(saved)
    setShowSaved(false)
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

  const [slackError, setSlackError] = React.useState(false)
  const toggleSlack = async () => {
    if (slackBusy) return
    setSlackError(false)
    setSlackBusy(true)
    try {
      if (onSlackChange) await onSlackChange(!slack)
      else await new Promise((resolve) => window.setTimeout(resolve, 500))
      setSlack(!slack)
    } catch {
      setSlackError(true)
    } finally {
      setSlackBusy(false)
    }
  }

  const shown = showSaved ? saved : draft
  const groups = [...new Set(events.map((event) => event.group))]
  const message =
    changedCount === 1 && changedEvents.length === 1
      ? `${events.find((event) => event.id === changedEvents[0])?.name ?? "A change"} isn't saved`
      : changedCount === 1 && quietChanged
        ? "Quiet hours aren't saved"
        : changedCount === 1 && daysChanged
          ? "Quiet days aren't saved"
          : `${plural(changedCount, "unsaved change")}`
  const quietLength = span(q.start, q.end)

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
          Notifications
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          Which events reach you, and where. Anything in your quiet hours waits until they end.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <Preview
          baseline={saved}
          compare={!showSaved && dirty}
          dirty={dirty}
          events={events}
          onShowSavedChange={setShowSaved}
          showSaved={showSaved}
          slack={slack}
          tomorrowDay={tomorrowDay}
          tomorrowLabel={tomorrowLabel}
          upcoming={upcoming}
          value={shown}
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
          {groups.map((group) => (
            <Group key={group} title={group}>
              {events
                .filter((event) => event.group === group)
                .map((event) => {
                  const channels = draft.channels[event.id] ?? []
                  const labelId = `${id}-${event.id}`
                  const live = channels.filter((channel) => slack || channel !== "slack")
                  return (
                    <Row
                      changed={changedEvents.includes(event.id)}
                      key={event.id}
                      control={
                        <ToggleGroup
                          aria-labelledby={labelId}
                          className={cn(CONTROL, "border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1")}
                          multiple
                          onValueChange={(next: string[]) => setChannels(event.id, next as Channel[])}
                          value={channels}
                        >
                          {CHANNELS.map((channel) => {
                            const Icon = channel.icon
                            const off = channel.id === "slack" && !slack
                            return (
                              <Toggle
                                aria-label={off ? "Slack, not connected" : channel.label}
                                className="gap-1.5 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-pressed:[&_svg]:text-[var(--hui-color-foreground-accent-primary)]"
                                disabled={off}
                                key={channel.id}
                                value={channel.id}
                              >
                                <Icon aria-hidden="true" className="size-3.5" />
                                {channel.label}
                              </Toggle>
                            )
                          })}
                        </ToggleGroup>
                      }
                      description={
                        live.length === 0 ? (
                          <span>
                            Off. <span className="text-[var(--hui-color-foreground-base-primary)]">You won&apos;t hear about this.</span>
                          </span>
                        ) : (
                          event.description
                        )
                      }
                      label={event.name}
                      labelId={labelId}
                    />
                  )
                })}
            </Group>
          ))}

          <Group title="Quiet hours">
            <Row
              changed={quietChanged}
              control={
                <Switch
                  aria-describedby={`${id}-quiet-summary`}
                  aria-labelledby={`${id}-quiet`}
                  checked={q.enabled}
                  onCheckedChange={(enabled) => setQuiet({ enabled })}
                />
              }
              description={
                <span className="tabular-nums" id={`${id}-quiet-summary`}>
                  {!q.enabled
                    ? "Off. Notifications arrive the moment something happens."
                    : q.days.length === 0
                      ? "Pick the days they apply to."
                      : `Nothing from ${clock(q.start)} to ${clock(q.end)} on ${dayList(q.days)}, ${hours(quietLength)}.`}
                </span>
              }
              inline
              label="Hold notifications overnight"
              labelId={`${id}-quiet`}
            >
              <DayStrip
                disabled={!q.enabled}
                dots={plan(upcoming, draft, tomorrowDay, slack).arrivals.map((arrival) => ({
                  at: arrival.item.at,
                  held: arrival.held,
                }))}
                end={q.end}
                onChange={(start, end) => setQuiet({ start, end })}
                start={q.start}
              />
            </Row>
            <Row
              changed={daysChanged}
              control={
                <ToggleGroup
                  aria-labelledby={`${id}-days`}
                  className={cn("w-[19rem] border-0 bg-[var(--wash)] shadow-none max-sm:w-full [&>*]:flex-1 [&>*]:px-0")}
                  disabled={!q.enabled}
                  multiple
                  onValueChange={(next: string[]) => setQuiet({ days: next.map(Number).sort((a, b) => a - b) })}
                  size="sm"
                  value={q.days.map(String)}
                >
                  {DAY_SHORT.map((day, index) => (
                    <Toggle aria-label={DAY_LONG[index]} key={day} value={String(index)}>
                      {day.slice(0, 2)}
                    </Toggle>
                  ))}
                </ToggleGroup>
              }
              description="Days whose nights are quiet. Weekends are often better left open."
              label="On these days"
              labelId={`${id}-days`}
            />
          </Group>

          <Group title="Where they go">
            <Row
              control={<span className="text-sm leading-5 break-all">{email}</span>}
              description="From approvals@recto.app, one email per event."
              label="Email"
            />
            <Row
              control={
                <Button
                  aria-busy={slackBusy || undefined}
                  disabled={slackBusy}
                  onClick={() => void toggleSlack()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {slackBusy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                  {slack ? "Disconnect" : "Connect Slack"}
                </Button>
              }
              description={
                <span aria-live="polite">
                  {slackError && <span className="block text-[var(--hui-color-foreground-danger-primary)]">Couldn’t update Slack. Try again.</span>}
                  {slack
                    ? `Direct messages from Recto in the ${slackWorkspace ?? "team"} Slack, never a channel.`
                    : "Not connected. Slack is skipped until you connect it."}
                </span>
              }
              label="Slack"
            />
            <Row
              control={<span className={SECONDARY}>Always on</span>}
              description="The bell in Recto keeps everything, quiet hours or not."
              label="Recto"
            />
          </Group>
        </form>
      </div>

      <SaveBar
        failure={failure}
        canUndo={previous !== null}
        dirty={dirty}
        formId={formId}
        message={message}
        mod={mod}
        onDiscard={discard}
        onUndo={() => void undo()}
        status={status}
        visible={barVisible}
      />
    </section>
  )
}

/** Tomorrow's notifications in the order they would land, with the channels they use. */
function Preview({
  value,
  baseline,
  compare,
  upcoming,
  events,
  dirty,
  showSaved,
  onShowSavedChange,
  slack,
  tomorrowDay,
  tomorrowLabel,
}: {
  value: NotificationSettingsValue
  /** The saved settings; what differs from them is underlined. */
  baseline: NotificationSettingsValue
  compare: boolean
  upcoming: UpcomingNotification[]
  events: NotificationEvent[]
  dirty: boolean
  showSaved: boolean
  onShowSavedChange: (next: boolean) => void
  slack: boolean
  tomorrowDay: number
  tomorrowLabel: string
}) {
  const headingId = React.useId()
  const reduce = useReducedMotion()
  const { arrivals, muted } = plan(upcoming, value, tomorrowDay, slack)
  const before = new Map(plan(upcoming, baseline, tomorrowDay, slack).arrivals.map((arrival) => [arrival.item.id, arrival]))
  const held = arrivals.filter((arrival) => arrival.held).length
  const count = (channel: Channel) => arrivals.filter((arrival) => arrival.channels.includes(channel)).length
  const nextDay = DAY_LONG[(tomorrowDay + 1) % 7]
  const firstLater = arrivals.findIndex((arrival) => arrival.arrives >= DAY)
  const eventName = (eventId: string) => events.find((event) => event.id === eventId)?.name ?? eventId

  return (
    <figure aria-labelledby={headingId} className="rounded-[18px] bg-[var(--stage)] p-3 lg:sticky lg:top-6 lg:order-2">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2 ps-2 pe-0.5 pb-2.5">
        <figcaption className="flex flex-col">
          <span className="text-[13px] leading-5 font-medium" id={headingId}>
            Tomorrow, as it would arrive
          </span>
          <span className={SECONDARY}>{tomorrowLabel}</span>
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

      <div className="rounded-[12px] bg-[var(--raised)] p-1.5 shadow-[var(--card)]">
        {arrivals.length === 0 ? (
          <p className={cn(SECONDARY, "px-3 py-6 text-center")}>Nothing would reach you tomorrow.</p>
        ) : (
          <ol aria-label={`Notifications for ${tomorrowLabel}`} className="flex flex-col">
            {arrivals.map((arrival, index) => {
              const { item } = arrival
              const later = arrival.arrives >= DAY
              const was = before.get(item.id)
              const timeChanged = compare && (!was || was.arrives !== arrival.arrives)
              const eventChanged = compare && (!was || channelWords(was.channels) !== channelWords(arrival.channels))
              return (
                <motion.li
                  className="flex flex-col"
                  key={item.id}
                  layout={reduce ? false : "position"}
                  transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {index === firstLater && (
                    <p className={cn(SECONDARY, "px-2.5 pt-3 pb-1")}>{nextDay}</p>
                  )}
                  <div className="flex gap-3 rounded-[8px] px-2.5 py-2.5">
                    <span className="w-10 shrink-0 pt-0.5 text-[13px] leading-5 tabular-nums">
                      <Changed on={timeChanged}>{clock(arrival.arrives)}</Changed>
                    </span>
                    {item.from ? (
                      <Avatar aria-hidden="true" className="[--fallback-font-size:10px]" color={item.from.color} shape="full" size="3" variant="soft">
                        <AvatarFallback>{initials(item.from.name)}</AvatarFallback>
                      </Avatar>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--inset)] text-[var(--hui-color-foreground-base-secondary)]"
                      >
                        <Clock className="size-3.5" />
                      </span>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="text-[13px] leading-5 text-pretty">
                        {item.from && <span className="font-medium">{item.from.name.split(" ")[0]} </span>}
                        <span className={item.from ? "text-[var(--hui-color-foreground-base-secondary)]" : undefined}>
                          {item.text}
                        </span>
                      </p>
                      <p className={cn(SECONDARY, "flex flex-wrap items-center gap-x-2 gap-y-0.5")}>
                        <span className="sr-only">{eventName(item.event)}, </span>
                        <Changed
                          className="inline-flex h-5 items-center gap-1.5 rounded-[6px] bg-[var(--inset)] px-1.5"
                          on={eventChanged}
                        >
                          {arrival.channels.map((channel) => {
                            const Icon = CHANNELS.find((entry) => entry.id === channel)?.icon ?? Bell
                            return <Icon aria-hidden="true" className="size-3.5" key={channel} />
                          })}
                          <span className="sr-only">{channelWords(arrival.channels)}</span>
                        </Changed>
                        {arrival.held && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Moon aria-hidden="true" className="size-3" />
                            Held from {clock(item.at)}
                            {later ? ", overnight" : ""}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </ol>
        )}
      </div>

      <div aria-live="polite" className="flex flex-col gap-2 px-2 pt-3.5 pb-1">
        <p className="text-[13px] leading-5 tabular-nums">
          {plural(arrivals.length, "notification")}
          {held > 0 && <span className="text-[var(--hui-color-foreground-base-secondary)]">, {held} held for quiet hours</span>}
        </p>
        <ul className={cn(SECONDARY, "flex flex-wrap gap-x-3.5 gap-y-1 tabular-nums")}>
          {CHANNELS.filter((channel) => channel.id !== "slack" || slack).map((channel) => {
            const Icon = channel.icon
            const n = count(channel.id)
            return (
              <li className="inline-flex items-center gap-1.5" key={channel.id}>
                <Icon aria-hidden="true" className="size-3.5" />
                {channel.id === "email"
                  ? plural(n, "email")
                  : channel.id === "slack"
                    ? plural(n, "Slack message")
                    : `${n} in Recto`}
              </li>
            )
          })}
        </ul>
        {muted.length > 0 && (
          <p className={SECONDARY}>
            Not sent:{" "}
            {muted
              .map((item) => (item.from ? `${item.from.name.split(" ")[0]} ${item.text}` : item.text))
              .join("; ")}
            .
          </p>
        )}
      </div>
    </figure>
  )
}

/**
 * The day from midnight to midnight with quiet hours shaded. Both ends drag,
 * and each is a slider for the keyboard.
 */
function DayStrip({
  start,
  end,
  disabled,
  dots,
  onChange,
}: {
  start: number
  end: number
  disabled: boolean
  dots: { at: number; held: boolean }[]
  onChange: (start: number, end: number) => void
}) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<"start" | "end" | null>(null)
  const startRef = React.useRef<HTMLDivElement>(null)
  const endRef = React.useRef<HTMLDivElement>(null)

  const place = (which: "start" | "end", minutes: number) => {
    const value = ((Math.round(minutes / STEP) * STEP) % DAY + DAY) % DAY
    const nextStart = which === "start" ? value : start
    const nextEnd = which === "end" ? value : end
    const quiet = span(nextStart, nextEnd)
    if (quiet < MIN_SPAN || DAY - quiet < MIN_SPAN) return
    onChange(nextStart, nextEnd)
  }

  const minutesAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return 0
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    return ratio * DAY
  }

  const segments = start < end ? [[start, end]] : [[start, DAY], [0, end]]
  const widest = segments.reduce((best, segment) => (segment[1] - segment[0] > best[1] - best[0] ? segment : best))
  const pct = (minutes: number) => `${(minutes / DAY) * 100}%`

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return
    const at = minutesAt(event.clientX)
    const near = (value: number) => Math.min(Math.abs(at - value), DAY - Math.abs(at - value))
    const which = near(start) <= near(end) ? "start" : "end"
    event.currentTarget.setPointerCapture(event.pointerId)
    setActive(which)
    ;(which === "start" ? startRef : endRef).current?.focus({ preventScroll: true })
    place(which, at)
    event.preventDefault()
  }

  const handle = (which: "start" | "end") => {
    const value = which === "start" ? start : end
    const label = which === "start" ? "Quiet hours start" : "Quiet hours end"
    return (
      <div
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-valuemax={DAY - STEP}
        aria-valuemin={0}
        aria-valuenow={value}
        aria-valuetext={clock(value)}
        className={cn(
          "group/handle absolute top-0 bottom-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none justify-center rounded-[8px] outline-none",
          "focus-visible:[&>span]:[outline:var(--hui-focus-ring)] focus-visible:[&>span]:outline-offset-2",
          disabled && "pointer-events-none",
        )}
        key={which}
        onKeyDown={(event) => {
          if (disabled) return
          const delta =
            event.key === "ArrowRight" || event.key === "ArrowUp"
              ? STEP
              : event.key === "ArrowLeft" || event.key === "ArrowDown"
                ? -STEP
                : event.key === "PageUp"
                  ? 60
                  : event.key === "PageDown"
                    ? -60
                    : null
          if (delta === null) return
          event.preventDefault()
          place(which, value + delta)
        }}
        ref={which === "start" ? startRef : endRef}
        role="slider"
        style={{ left: pct(value) }}
        tabIndex={disabled ? -1 : 0}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 h-9 w-[7px] -translate-y-1/2 rounded-full bg-[var(--raised)] shadow-[var(--float)] motion-safe:transition-[height] motion-safe:duration-150",
            active === which && "h-11",
            "group-hover/handle:h-11",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-7 rounded-[6px] px-1.5 text-[13px] leading-5 font-medium whitespace-nowrap tabular-nums motion-safe:transition-colors",
            active === which ? "bg-[var(--hui-color-foreground-base-primary)] text-[var(--hui-color-background-base-primary)]" : "",
          )}
        >
          {clock(value)}
        </span>
      </div>
    )
  }

  return (
    <div className={cn("mt-5 select-none motion-safe:transition-opacity", disabled && "opacity-45")}>
      <div className="relative pt-8">
        <div
          className="relative h-14 touch-none rounded-[12px] bg-[var(--day)] shadow-[inset_0_0_0_0.5px_var(--hui-color-border-base-secondary)]"
          onLostPointerCapture={() => setActive(null)}
          onPointerDown={onPointerDown}
          onPointerMove={(event) => {
            if (active) place(active, minutesAt(event.clientX))
          }}
          onPointerUp={() => setActive(null)}
          ref={trackRef}
        >
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[12px]">
            {segments.map(([from, to]) => (
              <div
                className="absolute inset-y-0 flex items-center justify-center gap-1.5 bg-[var(--night)] text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
                key={from}
                style={{ left: pct(from), width: pct(to - from) }}
              >
                {from === widest[0] && to - from >= 150 && (
                  <>
                    <Moon className="size-3.5" />
                    <span className="max-sm:hidden">Quiet</span>
                  </>
                )}
              </div>
            ))}
            {[6, 12, 18].map((hour) => (
              <span
                className="absolute bottom-0 h-1.5 w-px bg-[var(--hui-color-border-base-secondary)]"
                key={hour}
                style={{ left: pct(hour * 60) }}
              />
            ))}
            {dots.map((dot, index) => (
                <span
                  className={cn(
                    "absolute top-[11px] size-[7px] -translate-x-1/2 rounded-full",
                    dot.held
                      ? "shadow-[inset_0_0_0_1.25px_var(--hui-color-foreground-base-secondary)]"
                      : "bg-[var(--hui-color-foreground-base-primary)]",
                  )}
                  key={`${dot.at}-${index}`}
                  style={{ left: pct(dot.at) }}
                />
              ))}
          </div>
          {handle("start")}
          {handle("end")}
        </div>
      </div>
      <div aria-hidden="true" className={cn(SECONDARY, "relative mt-2 h-5 tabular-nums")}>
        {[0, 6, 12, 18, 24].map((hour) => (
          <span
            className={cn(
              "absolute",
              hour === 0 ? "start-0" : hour === 24 ? "end-0" : "-translate-x-1/2",
            )}
            key={hour}
            style={hour === 0 || hour === 24 ? undefined : { left: pct(hour * 60) }}
          >
            {String(hour % 24).padStart(2, "0")}:00
          </span>
        ))}
      </div>
      <p className={cn(SECONDARY, "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1")}>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-[7px] rounded-full bg-[var(--hui-color-foreground-base-primary)]" />
          Arrives as it happens
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-[7px] rounded-full shadow-[inset_0_0_0_1.25px_var(--hui-color-foreground-base-secondary)]"
          />
          Held until {clock(end)}
        </span>
      </p>
    </div>
  )
}

/** Marks a piece of the preview that an unsaved edit changed. */
function Changed({ on, className, children }: { on: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "decoration-[1.5px] underline-offset-[3px] motion-safe:transition-[text-decoration-color,box-shadow] motion-safe:duration-200",
        on ? "underline decoration-[var(--hui-color-border-accent-emphasis)]" : "decoration-transparent",
        on && className?.includes("inline-flex") && "no-underline shadow-[inset_0_0_0_1px_var(--hui-color-border-accent-emphasis)]",
        className,
      )}
    >
      {children}
    </span>
  )
}

function SaveBar({
  failure,
  message,
  dirty,
  status,
  visible,
  canUndo,
  mod,
  formId,
  onDiscard,
  onUndo,
}: {
  failure: string | null
  message: string
  dirty: boolean
  status: "idle" | "saving" | "saved" | "restored"
  visible: boolean
  canUndo: boolean
  mod: string
  formId: string
  onDiscard: () => void
  onUndo: () => void
}) {
  const saving = status === "saving"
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
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[var(--hui-color-background-accent-emphasis)]" />
              <span className="tabular-nums">{message}</span>
            </>
          ) : saving ? (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">Saving notifications</span>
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
              disabled={saving}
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
  inline = false,
  children,
}: {
  inline?: boolean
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
      <div className={cn("flex items-center justify-between gap-x-8 gap-y-3", inline ? "max-sm:items-start" : "flex-wrap")}>
        <div className={cn("flex flex-1 flex-col gap-0.5", inline ? "min-w-0" : "min-w-[min(100%,15rem)]")}>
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
        <div className={cn("flex min-w-0 shrink-0 items-center", !inline && "max-sm:w-full", inline && "max-sm:pt-0.5")}>{control}</div>
      </div>
      {children}
    </div>
  )
}

export type {
  SettingsNotificationsProps,
  NotificationEvent,
  NotificationSettingsValue,
  UpcomingNotification,
  QuietHours,
  Channel,
}

"use client"

import * as React from "react"

export interface StudioClock {
  city: string
  /** An IANA time zone, such as "Europe/Lisbon". */
  timeZone: string
  opens: number
  closes: number
  /** Days a shift begins. Sunday is 0, Saturday is 6. Omit for daily hours. */
  days?: number[]
}

export const FERROW_CLOCK: StudioClock = {
  city: "Porto",
  timeZone: "Europe/Lisbon",
  opens: 9,
  closes: 18,
  days: [1, 2, 3, 4, 5],
}

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const two = (value: number) => String(value).padStart(2, "0")
const minuteNow = () => Math.floor(Date.now() / 60_000)

function subscribe(onMinute: () => void) {
  let timer: number
  const schedule = () => {
    window.clearTimeout(timer)
    onMinute()
    if (!document.hidden) timer = window.setTimeout(schedule, 60_000 - (Date.now() % 60_000) + 10)
  }
  schedule()
  document.addEventListener("visibilitychange", schedule)
  return () => {
    window.clearTimeout(timer)
    document.removeEventListener("visibilitychange", schedule)
  }
}

/** Format the studio's local day and wall time together, including across a clock change. */
export function useStudioClock({ timeZone, opens, closes, days }: StudioClock) {
  const now = React.useSyncExternalStore(subscribe, minuteNow, () => null)
  if (now === null) return null
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now * 60_000)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
  const hour = Number(get("hour"))
  const minute = Number(get("minute"))
  const day = WEEK.indexOf(get("weekday"))
  const working = (offset: number) => days?.includes((day + offset + 7) % 7) ?? true
  const open =
    opens > closes
      ? (working(0) && hour >= opens) || (working(-1) && hour < closes)
      : working(0) && hour >= opens && hour < closes

  let status = open ? `Open until ${two(closes)}:00` : "Closed"
  if (!open && opens !== closes) {
    for (let offset = hour < opens ? 0 : 1; offset <= 7; offset++) {
      if (!working(offset)) continue
      const next = offset === 0 ? "today" : offset === 1 ? "tomorrow" : WEEK[(day + offset) % 7]
      status = `Back ${next} at ${two(opens)}:00`
      break
    }
  }
  return { time: `${two(hour)}:${two(minute)}`, hour, minute, open, status }
}

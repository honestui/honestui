"use client"

import * as React from "react"
import { DayPicker, dateMatchModifiers } from "react-day-picker"
import type { ClassNames, DateRange as DayPickerDateRange, Matcher } from "react-day-picker"
import { format } from "date-fns"
import type { Locale } from "date-fns"
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from "honestui/icons"

import { cn } from "../../../lib/utils.js"
import { Button } from "../../ui/button.js"

import { completeRange, type DateRange } from "./date-range-utils"

// Separate the day hit area from the band behind it so each endpoint stays circular.
const DAY_BUTTON_CLASS =
  "relative z-[1] inline-flex size-[32px] max-w-full cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-full p-0 text-[var(--hui-color-foreground-base-primary)] tabular-nums [font-size:13px] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] outline-none motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:[outline-offset:-1px]"

// Leave a small gutter between weeks while keeping the band continuous
// across neighboring days. The half bands sit behind the endpoint buttons.
const CELL_BASE_CLASSES = cn(
  "relative h-[36px] w-[34px] p-0 text-center align-middle",
  // Today: a 4px dot under the number.
  "[&[data-today]>button]:after:pointer-events-none [&[data-today]>button]:after:absolute [&[data-today]>button]:after:bottom-[3px] [&[data-today]>button]:after:left-1/2 [&[data-today]>button]:after:size-1 [&[data-today]>button]:after:-translate-x-1/2 [&[data-today]>button]:after:rounded-full [&[data-today]>button]:after:bg-current [&[data-today]>button]:after:content-['']",
  "[&[data-today]:not(.hui-range-endpoint)>button]:[font-weight:var(--hui-font-weight-medium)]",
  "[&[data-disabled]>button]:pointer-events-none [&[data-disabled]>button]:cursor-not-allowed [&[data-disabled]>button]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]!",
  "[&[data-outside]:not([data-disabled]):not(.hui-range-endpoint):not(.hui-range-midpoint)>button:not(:disabled)]:text-[var(--hui-color-foreground-base-secondary)]"
)

function buildRangeClassNames(previewing: boolean): Partial<ClassNames> {
  const fill = previewing
    ? "[&>button]:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_10%,transparent)]! [&>button]:text-[var(--hui-color-foreground-base-primary)]! [&>button]:shadow-[inset_0_0_0_1px_var(--hui-color-foreground-base-primary)]"
    : "[&>button]:bg-[var(--hui-color-background-neutral-emphasis)]! [&>button]:text-[var(--hui-color-foreground-base-emphasis)]! [&>button:hover]:bg-[color-mix(in_oklch,var(--hui-color-background-neutral-emphasis)_86%,var(--hui-color-background-base-primary))]!"
  const emphasis = cn(
    "hui-range-endpoint [&>button]:[font-weight:var(--hui-font-weight-medium)]",
    "forced-colors:[&>button:not(:disabled)]:[-webkit-text-fill-color:ButtonText]",
    "forced-colors:[&>button]:border-2 forced-colors:[&>button]:border-[Highlight]",
    previewing && "forced-colors:[&>button]:border-dashed",
    fill
  )
  const band = cn(
    "before:pointer-events-none before:absolute before:inset-y-[2px] data-hidden:before:hidden",
    previewing
      ? "before:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_6%,transparent)]"
      : "before:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_9%,transparent)]"
  )
  const endpoint = cn(
    emphasis,
    band,
    "[&.hui-range-start.hui-range-end]:before:hidden"
  )
  return {
    selected: emphasis,
    range_start: cn(endpoint, "hui-range-start before:start-1/2 before:end-0 last:before:hidden [&:has(+[data-hidden])]:before:hidden"),
    range_end: cn(endpoint, "hui-range-end before:start-0 before:end-1/2 first:before:hidden [[data-hidden]+&]:before:hidden"),
    range_middle: cn(
      "hui-range-midpoint before:inset-x-0 first:before:rounded-s-full last:before:rounded-e-full",
      "[[data-hidden]+&]:before:rounded-s-full [&:has(+[data-hidden])]:before:rounded-e-full",
      "[&>button]:text-[var(--hui-color-foreground-base-primary)]!",
      "forced-colors:[&>button]:underline forced-colors:[&>button]:underline-offset-4",
      previewing && "forced-colors:[&>button]:decoration-dashed",
      band
    ),
  }
}

export interface DateRangeCalendarLabels {
  previousMonth: string
  nextMonth: string
  todayLabel: (formattedDate: string) => string
  /** Adds a day's place in the range to its name. */
  rangeDayLabel?:
    | ((formattedDate: string, position: "single" | "start" | "middle" | "end") => string)
    | undefined
}

export interface DateRangeCalendarProps {
  /** The committed or temporary range rendered as selected. */
  selected?: DateRange | undefined
  /** Called for every selectable day the user activates. */
  onDaySelect: (date: Date) => void
  /** Earliest selectable date; navigation stops here too. */
  minDate?: Date | undefined
  /** Latest selectable date; navigation stops here too. */
  maxDate?: Date | undefined
  /** Extra availability rules beyond min and max. */
  isDateDisabled?: ((date: Date) => boolean) | undefined
  numberOfMonths?: number
  locale?: Locale | undefined
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined
  showOutsideDays?: boolean
  /** Let an enclosing popover handle focus after positioning. */
  autoFocus?: boolean
  labels: DateRangeCalendarLabels
  /**
   * When the value changes while the picker stays open, the parent bumps a
   * nonce anchored to the month that should become visible, such as after
   * picking a preset from another month.
   */
  monthSync?: { date: Date; nonce: number } | undefined
}

export function DateRangeCalendar({
  selected,
  onDaySelect,
  minDate,
  maxDate,
  isDateDisabled,
  numberOfMonths = 2,
  locale,
  weekStartsOn,
  showOutsideDays = numberOfMonths === 1,
  autoFocus = true,
  labels,
  monthSync,
}: DateRangeCalendarProps) {
  // The calendar mounts once per popover session, so starting from the
  // current selection is enough. No sync effects needed.
  const initialMonth = React.useMemo(() => resolveInitialMonth(selected), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [month, setMonth] = React.useState<Date>(initialMonth)
  const [previewEnd, setPreviewEnd] = React.useState<Date | undefined>(undefined)

  const disabledMatchers = buildDisabledMatchers(minDate, maxDate, isDateDisabled)
  const startNavigationMonth = minDate ? firstOfMonth(minDate) : undefined
  const endNavigationMonth = maxDate ? firstOfMonth(maxDate) : undefined

  // Adjusting state during render is the React-approved way to react to a
  // parent-driven "show this month" signal without effect cascades.
  const [syncedNonce, setSyncedNonce] = React.useState(monthSync?.nonce)
  if (monthSync && monthSync.nonce !== syncedNonce) {
    setSyncedNonce(monthSync.nonce)
    // Avoid shifting both grids when a preset already fits in view.
    const nextMonth = addMonths(month, numberOfMonths)
    if (monthSync.date < month || monthSync.date >= nextMonth || (selected?.to && selected.to >= nextMonth)) {
      setMonth(clampToNavigation(monthSync.date, startNavigationMonth, endNavigationMonth))
    }
    if (previewEnd) {
      setPreviewEnd(undefined)
    }
  }
  const selectingEnd = Boolean(selected?.from && !selected?.to)
  const displayed: DayPickerDateRange | undefined =
    selectingEnd && selected?.from && previewEnd && !isSameCalendarDay(selected.from, previewEnd)
      ? completeRange(selected.from, previewEnd)
      : selected

  const previewing = Boolean(
    displayed && displayed.from && displayed.to && !isSameCalendarDay(displayed.from, displayed.to) && selectingEnd
  )
  const rangeClassNames = buildRangeClassNames(previewing)

  const previousDisabled = startNavigationMonth ? month.getTime() <= startNavigationMonth.getTime() : false
  const nextDisabled = endNavigationMonth
    ? addMonths(firstOfMonth(month), numberOfMonths - 1).getTime() >= endNavigationMonth.getTime()
    : false

  // Hover and keyboard focus preview the proposed range while only the
  // start date exists. Unavailable dates never become the previewed end.
  const updatePreviewEnd = (date: Date, unavailable: boolean) => {
    if (!selectingEnd || unavailable) {
      return
    }
    setPreviewEnd(date)
  }

  const clearPreviewEnd = () => {
    setPreviewEnd(undefined)
  }

  return (
    <div data-slot="date-range-calendar" className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-(--hui-space-9) items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.previousMonth}
          disabled={previousDisabled}
          className="pointer-events-auto size-8 [&_svg]:size-[18px]! pointer-coarse:w-[40px] pointer-coarse:after:hidden rounded-[var(--hui-radius-1)] text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)] disabled:opacity-40"
          onClick={() => setMonth(shiftMonth(month, -1, startNavigationMonth, endNavigationMonth))}
        >
          <ChevronLeftIcon className="size-4 rtl:rotate-180" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={labels.nextMonth}
          disabled={nextDisabled}
          className="pointer-events-auto size-8 [&_svg]:size-[18px]! pointer-coarse:w-[40px] pointer-coarse:after:hidden rounded-[var(--hui-radius-1)] text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)] disabled:opacity-40"
          onClick={() => setMonth(shiftMonth(month, 1, startNavigationMonth, endNavigationMonth))}
        >
          <ChevronRightIcon className="size-4 rtl:rotate-180" />
        </Button>
      </div>

      <DayPicker
        mode="range"
        excludeDisabled
        selected={displayed}
        onSelect={(range, triggerDate) => {
          void range
          if (!triggerDate || matchersReject(disabledMatchers, triggerDate)) {
            return
          }
          // Keep the month under the pointer steady between the two picks.
          // Only adjacent days outside the displayed months need navigation.
          setPreviewEnd(undefined)
          if (triggerDate < month || triggerDate >= addMonths(month, numberOfMonths)) {
            setMonth(clampToNavigation(triggerDate, startNavigationMonth, endNavigationMonth))
          }
          onDaySelect(triggerDate)
        }}
        onDayMouseEnter={(date, modifiers) => {
          updatePreviewEnd(date, modifiers.disabled === true)
        }}
        onDayMouseLeave={() => {
          clearPreviewEnd()
        }}
        onDayFocus={(date, modifiers) => {
          updatePreviewEnd(date, modifiers.disabled === true)
        }}
        onDayBlur={() => {
          clearPreviewEnd()
        }}
        month={month}
        onMonthChange={(nextMonthValue) => {
          setMonth(
            clampToNavigation(nextMonthValue, startNavigationMonth, endNavigationMonth)
          )
        }}
        numberOfMonths={numberOfMonths}
        hideNavigation
        showOutsideDays={showOutsideDays}
        autoFocus={autoFocus}
        locale={locale}
        weekStartsOn={weekStartsOn}
        disabled={disabledMatchers}
        classNames={{
          months: "flex items-start gap-x-[28px]",
          month: numberOfMonths === 1 ? "flex w-full min-w-0 flex-col" : "flex flex-col",
          month_caption:
            "mb-(--hui-space-2) flex h-(--hui-space-9) items-center justify-center text-center text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-regular)]",
          caption_label: "",
          nav: "hidden",
          button_previous: "hidden",
          button_next: "hidden",
          weekdays: "",
          weekday:
            "h-8 w-[34px] text-center align-middle text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-small)]",
          week: "min-w-max",
          weeks: "border-collapse",
          month_grid: numberOfMonths === 1 ? "w-full table-fixed border-collapse" : "w-[238px] table-fixed border-collapse",
          day: CELL_BASE_CLASSES,
          day_button: DAY_BUTTON_CLASS,
          today: "",
          outside: "",
          disabled: "",
          range_middle: rangeClassNames.range_middle ?? "",
          range_start: rangeClassNames.range_start ?? "",
          range_end: rangeClassNames.range_end ?? "",
          selected: selectingEnd && !previewing ? rangeClassNames.selected ?? "" : "",
          footer: "sr-only",
        }}
        labels={{
          labelDayButton: (date, modifiers, options) =>
            buildDayLabel(date, modifiers, options ?? {}, locale, labels),
        }}
      />
    </div>
  )
}

function buildDisabledMatchers(
  minDate: Date | undefined,
  maxDate: Date | undefined,
  isDateDisabled: ((date: Date) => boolean) | undefined
): Matcher[] {
  const matchers: Matcher[] = []
  if (minDate) {
    matchers.push({ before: minDate })
  }
  if (maxDate) {
    matchers.push({ after: maxDate })
  }
  if (isDateDisabled) {
    matchers.push(isDateDisabled)
  }
  return matchers
}

function matchersReject(matchers: Matcher[], date: Date): boolean {
  return matchers.length > 0 && dateMatchModifiers(date, matchers)
}

function resolveInitialMonth(selected: DateRange | undefined): Date {
  const anchor = selected?.from ?? selected?.to ?? new Date()
  return firstOfMonth(anchor)
}

function firstOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function shiftMonth(
  month: Date,
  amount: number,
  startLimit: Date | undefined,
  endLimit: Date | undefined
): Date {
  let candidate = addMonths(month, amount)
  if (startLimit && candidate < startLimit) {
    candidate = startLimit
  }
  if (endLimit && candidate > endLimit) {
    candidate = endLimit
  }
  return candidate
}

function clampToNavigation(
  month: Date,
  startMonth: Date | undefined,
  endMonth: Date | undefined
): Date {
  return shiftMonth(month, 0, startMonth, endMonth)
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

const RANGE_DAY_SUFFIX = {
  single: "single day range",
  start: "start of range",
  middle: "within range",
  end: "end of range",
}

function defaultRangeDayLabel(date: string, position: keyof typeof RANGE_DAY_SUFFIX): string {
  return `${date}, ${RANGE_DAY_SUFFIX[position]}`
}

function buildDayLabel(
  date: Date,
  modifiers: Record<string, boolean | undefined>,
  options: { locale?: Locale },
  locale: Locale | undefined,
  { todayLabel, rangeDayLabel = defaultRangeDayLabel }: DateRangeCalendarLabels
): string {
  let label = format(date, "EEEE, MMMM d, yyyy", { ...(options ?? {}), locale })
  if (modifiers.range_start && modifiers.range_end) {
    label = rangeDayLabel(label, "single")
  } else if (modifiers.range_start) {
    label = rangeDayLabel(label, "start")
  } else if (modifiers.range_end) {
    label = rangeDayLabel(label, "end")
  } else if (modifiers.range_middle) {
    label = rangeDayLabel(label, "middle")
  }
  if (modifiers.today) {
    label = todayLabel(label)
  }
  return label
}

"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  addDays,
  isBefore,
  isAfter,
  startOfDay,
} from "date-fns"
import type { Locale } from "date-fns"
import {
  ArrowRight as ArrowRightIcon,
  Calendar as CalendarIcon,
  X as CloseIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/default/ui/popover"

import {
  formatDateLabel,
  formatTriggerText,
  isRangeComplete,
} from "./date-range-utils"
import type { DateRange } from "./date-range-utils"
import {
  DateRangeCalendar,
  type DateRangeCalendarLabels,
} from "./date-range-calendar"
import {
  DateRangePresets,
  getDateRangePresets,
} from "./date-range-presets"
import type { DateRangePreset } from "./date-range-presets"

export type { DateRange, DateRangePreset }
export { getDateRangePresets }

export interface DateRangePickerLabels extends DateRangeCalendarLabels {
  calendarTitle?: string | undefined
  startDate?: string | undefined
  endDate?: string | undefined
  /** Accessible name for the trigger clear action. */
  clearAction: string
  /** Shown in the trigger while only the start date is picked. */
  selectEndDate: string
  /** Accessible name for the preset group. */
  presetsGroup?: string | undefined
  /** Announced when the start date has been picked. */
  startSelected?: ((formattedStartDate: string) => string) | undefined
  /** Announced when a complete range is picked or applied. */
  rangeSelected?: ((formattedFrom: string, formattedTo: string) => string) | undefined
  /** Announced when the value clears. */
  cleared?: string | undefined
  /** Commits the draft in `confirmMode`. */
  apply?: string | undefined
  /** Discards the draft in `confirmMode`. */
  cancel?: string | undefined
  /** Empties the draft in `confirmMode`. */
  clear?: string | undefined
  /** The length of a complete draft, shown in `confirmMode`. */
  rangeLength?: ((days: number) => string) | undefined
}

const DEFAULT_LABELS: DateRangePickerLabels = {
  calendarTitle: "Choose dates",
  startDate: "Start date",
  endDate: "End date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  todayLabel: (formatted) => `Today, ${formatted}`,
  clearAction: "Clear date range",
  selectEndDate: "Select end date",
  presetsGroup: "Quick ranges",
  startSelected: (formatted) =>
    `Start date selected, ${formatted}. Choose an end date.`,
  rangeSelected: (from, to) => `Date range selected, ${from} through ${to}.`,
  cleared: "Date range cleared.",
  apply: "Apply",
  cancel: "Cancel",
  clear: "Clear",
  rangeLength: (days) => (days === 1 ? "1 day" : `${days} days`),
}

export interface DateRangePickerProps
  extends Omit<
    React.ComponentProps<typeof Button>,
    | "onChange"
    | "value"
    | "defaultValue"
    | "children"
    | "disabled"
    | "required"
    | "type"
    | "variant"
    | "size"
    | "appearance"
  > {
  /** Controlled range. Omit to let the picker manage its own value. */
  value?: DateRange | undefined
  /** Initial range for uncontrolled use. */
  defaultValue?: DateRange | undefined
  /** Called with the committed range, or undefined once cleared. */
  onValueChange?: ((range: DateRange | undefined) => void) | undefined
  /** Controlled popover state. */
  open?: boolean | undefined
  /** Initial popover state for uncontrolled use. */
  defaultOpen?: boolean | undefined
  /** Called whenever the popover opens or closes. */
  onOpenChange?: ((open: boolean) => void) | undefined
  /** Earliest selectable date; navigation stops here too. */
  minDate?: Date | undefined
  /** Latest selectable date; navigation stops here too. */
  maxDate?: Date | undefined
  /** Extra availability rules beyond min and max. */
  isDateDisabled?: ((date: Date) => boolean) | undefined
  /** Visible calendar months. One month is used on narrow screens. */
  numberOfMonths?: number
  /** A date-fns locale used for formatting and week starts. */
  locale?: Locale | undefined
  /** Overrides the locale's first day of the week. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined
  /** Shows dates from adjacent months. Defaults to true for a single month only. */
  showOutsideDays?: boolean
  /** Optional quick ranges shown beside the calendar. */
  presets?: DateRangePreset[] | undefined
  /** Requires Apply before the value commits. */
  confirmMode?: boolean
  /** Allows clearing the value from the trigger and footer. */
  clearable?: boolean
  /** Prevents all interaction. */
  disabled?: boolean
  /** Shows the value without allowing edits. */
  readOnly?: boolean
  /** Marks the value as required; hides the clear action. */
  required?: boolean
  /** Applies the invalid treatment to the trigger. */
  invalid?: boolean
  /** Trigger text while empty. */
  placeholder?: string
  /** Replaces the visible formatting for complete ranges. */
  formatRange?: ((range: DateRange) => string) | undefined
  /** Overrides built-in strings for localization. */
  labels?: Partial<DateRangePickerLabels>
}

/**
 * Picks a date range from a popover of quick ranges and calendars. Values
 * stay incomplete until the second endpoint arrives, so applications never
 * receive half a range.
 */
function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  minDate,
  maxDate,
  isDateDisabled,
  numberOfMonths = 2,
  locale,
  weekStartsOn,
  showOutsideDays,
  presets,
  confirmMode = false,
  clearable = true,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  placeholder = "Select date range",
  formatRange,
  labels: labelsProp,
  className,
  ...triggerProps
}: DateRangePickerProps) {
  const labels: DateRangePickerLabels = React.useMemo(
    () => ({ ...DEFAULT_LABELS, ...labelsProp }),
    [labelsProp]
  )

  const [internalValue, setInternalValue] = React.useState<DateRange | undefined>(defaultValue)
  const isControlledValue = value !== undefined
  // An absent controlled value reads the same as a cleared value, which is
  // correct either way: both mean no committed range.
  const committed = (isControlledValue ? value : internalValue) ?? undefined

  const [openUncontrolled, setOpenUncontrolled] = React.useState(defaultOpen)
  const isOpen = open !== undefined ? open : openUncontrolled

  // Draft records work in progress while the popover is open. When it is
  // inactive the trigger falls back to the committed value.
  const [draftActive, setDraftActive] = React.useState(false)
  const [draftValue, setDraftValue] = React.useState<DateRange | undefined>(undefined)

  // A parent can close a controlled picker without an onOpenChange event.
  if (!isOpen && draftActive) {
    setDraftActive(false)
    setDraftValue(undefined)
  }

  const [monthSync, setMonthSync] = React.useState<{ date: Date; nonce: number } | undefined>(
    undefined
  )

  const [announcement, setAnnouncement] = React.useState("")
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const displayed: DateRange | undefined = draftActive ? draftValue : committed

  const compact = useCompactCalendar()
  const PickerRoot = compact ? Dialog.Root : Popover
  const PickerTrigger = compact ? Dialog.Trigger : PopoverTrigger
  const effectiveMonths = compact ? 1 : Number.isFinite(numberOfMonths) && numberOfMonths >= 1
    ? Math.floor(numberOfMonths)
    : 2

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) {
        setOpenUncontrolled(next)
      }
      onOpenChange?.(next)
      // Discarding the draft on both edges covers cancel, outside clicks,
      // and Escape without dedicated paths.
      setDraftActive(false)
      setDraftValue(undefined)
    },
    [open, onOpenChange]
  )

  const commit = React.useCallback(
    (range: DateRange | undefined) => {
      // A parent that clears passes `undefined` back, which reads the internal
      // value again, so clearing empties both.
      if (!isControlledValue || range === undefined) {
        setInternalValue(range)
      }
      onValueChange?.(range)
    },
    [isControlledValue, onValueChange]
  )

  const announce = React.useCallback((message: string | undefined) => {
    if (message) {
      setAnnouncement(message)
    }
  }, [])

  const announceSelection = React.useCallback(
    (range: DateRange | undefined) => {
      if (!range?.from) {
        return
      }
      if (!range.to) {
        announce(labels.startSelected?.(formatDateLabel(range.from, locale)))
        return
      }
      announce(
        labels.rangeSelected?.(
          formatDateLabel(range.from, locale),
          formatDateLabel(range.to, locale)
        )
      )
    },
    [announce, labels, locale]
  )

  const isAvailable = React.useCallback(
    (date: Date) => {
      const day = startOfDay(date)
      if (minDate && isBefore(day, startOfDay(minDate))) {
        return false
      }
      if (maxDate && isAfter(day, startOfDay(maxDate))) {
        return false
      }
      return isDateDisabled ? !isDateDisabled(day) : true
    },
    [minDate, maxDate, isDateDisabled]
  )

  const spansUnavailableDay = React.useCallback(
    (range: DateRange): boolean => {
      if (!range.from || !range.to) {
        return false
      }
      const first = startOfDay(range.from)
      const last = startOfDay(range.to)
      if (!isAvailable(first) || !isAvailable(last)) return true
      if (!isDateDisabled) return false

      // Advance by calendar day, including across daylight-saving transitions.
      for (let date = addDays(first, 1); date < last; date = addDays(date, 1)) {
        if (isDateDisabled(date)) return true
      }
      return false
    },
    [isAvailable, isDateDisabled]
  )

  const handleDaySelect = React.useCallback(
    (day: Date) => {
      const base: DateRange = displayed ?? { from: undefined }
      let next: DateRange
      if (base.from && base.to) {
        // Starting another range never asks users to clear first.
        next = { from: day }
      } else if (base.from) {
        const completed =
          day.getTime() >= base.from.getTime() ? { from: base.from, to: day } : { from: day, to: base.from }
        next = completed
      } else {
        next = { from: day }
      }

      if (next.to && spansUnavailableDay(next)) {
        // A range would cross an unavailable date; restart from this day.
        next = { from: day }
      }

      setDraftActive(true)
      setDraftValue(next)

      if (isRangeComplete(next)) {
        announceSelection(next)
        if (!confirmMode) {
          commit(next)
          setOpen(false)
        }
      } else {
        announce(labels.startSelected?.(formatDateLabel(day, locale)))
      }
    },
    [
      displayed,
      spansUnavailableDay,
      announce,
      announceSelection,
      labels,
      locale,
      confirmMode,
      commit,
      setOpen,
    ]
  )

  const handlePresetSelect = React.useCallback(
    (range: DateRange) => {
      setDraftActive(true)
      setDraftValue(range)
      setMonthSync((current) => ({ date: range.from ?? new Date(), nonce: (current?.nonce ?? 0) + 1 }))
      announceSelection(range)
      if (!confirmMode) {
        if (isRangeComplete(range)) {
          commit(range)
        }
        setOpen(false)
      }
    },
    [announceSelection, confirmMode, commit, setOpen]
  )

  const handleClear = React.useCallback(() => {
    setDraftActive(true)
    setDraftValue(undefined)
    announce(labels.cleared)
  }, [announce, labels])

  const canClear = clearable && !required
  const pending = draftActive ? draftValue : committed
  const canApply =
    isRangeComplete(pending) || (canClear && draftActive && !pending && Boolean(committed?.from))

  const triggerText = formatTriggerText(displayed, {
    locale,
    placeholder,
    selectEndDateLabel: labels.selectEndDate,
    formatRange,
  })

  const showFooter = confirmMode && !readOnly

  if (readOnly) {
    return (
      <div
        data-slot="date-range-trigger"
        data-readonly
        aria-disabled={true}
        className={cn(triggerClassNames({ invalid }), "cursor-default px-[var(--hui-field-padding-inline,var(--hui-space-3))] hover:bg-inherit", className)}
      >
        <CalendarIcon aria-hidden className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
        <span className="truncate">{triggerText}</span>
      </div>
    )
  }

  return (
    <div data-slot="date-range-picker-root" className="relative inline-flex w-full">
      <PickerRoot open={isOpen} onOpenChange={setOpen}>
        <PickerTrigger
          ref={triggerRef}
          render={
            <Button
              data-slot="date-range-trigger"
              data-size="default"
              data-open={isOpen || undefined}
              variant="ghost"
              className={cn(
                triggerClassNames({ invalid }),
                "justify-start px-[var(--hui-field-padding-inline,var(--hui-space-3))]",
                canClear && committed && "pe-[var(--hui-space-9)] pointer-coarse:pe-[46px]",
                className
              )}
              disabled={disabled}
              aria-invalid={invalid || undefined}
              {...triggerProps}
            />
          }
        >
          <CalendarIcon
            aria-hidden
            className="pointer-events-none size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
          />
          <span
            className={cn(
              "truncate",
              !displayed &&
                "text-[var(--hui-color-foreground-base-secondary)]"
            )}
          >
            {triggerText}
          </span>
        </PickerTrigger>

        {canClear && committed !== undefined && (
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={labels.clearAction}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation()
              setDraftActive(false)
              setDraftValue(undefined)
              commit(undefined)
              announce(labels.cleared)
              // The button goes away with the value, so focus moves to the trigger.
              triggerRef.current?.focus()
            }}
            className="absolute end-[var(--hui-space-2)] pointer-coarse:end-0 pointer-coarse:after:hidden pointer-coarse:size-[44px] top-1/2 z-10 -translate-y-1/2 rounded-full opacity-72 transition-opacity hover:opacity-100"
          >
            <CloseIcon />
          </Button>
        )}

        <CalendarSurface compact={compact} labels={labels} showFooter={showFooter}>
          <div
            data-slot="date-range-body"
            className={cn("flex min-h-0 overflow-auto overscroll-contain", compact && "flex-col")}
          >
            {presets && presets.length > 0 && (
              <DateRangePresets
                presets={presets}
                value={displayed}
                onSelect={handlePresetSelect}
                isRangeDisabled={spansUnavailableDay}
                ariaLabel={labels.presetsGroup}
                disabled={disabled}
                className={cn(
                  "shrink-0 border-[var(--hui-color-border-base-primary)]",
                  compact
                    ? "grid! grid-cols-[repeat(auto-fit,minmax(min(6.25rem,100%),1fr))] gap-1 border-b p-2 max-h-36 overflow-y-auto [&>button]:justify-center [&>button]:px-1 [&>button]:gap-1 [&>button]:text-xs [&>button]:bg-[var(--hui-color-background-base-secondary)]"
                    : "w-[152px] gap-1 border-e p-[12px]"
                )}
              />
            )}

            <div className={cn("min-w-0 shrink-0", compact ? "p-3" : "px-[20px] pt-3 pb-4")}>
              <DateRangeCalendar
                autoFocus={false}
                selected={draftActive ? draftValue : committed}
                onDaySelect={handleDaySelect}
                minDate={minDate}
                maxDate={maxDate}
                isDateDisabled={isDateDisabled}
                numberOfMonths={effectiveMonths}
                locale={locale}
                weekStartsOn={weekStartsOn}
                showOutsideDays={showOutsideDays ?? effectiveMonths === 1}
                monthSync={monthSync}
                labels={labels}
              />
            </div>
          </div>

          {showFooter && (
            <div
              data-slot="date-range-footer"
              className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--hui-color-border-base-primary)] px-4 py-3 pointer-coarse:[&_button]:after:hidden pointer-coarse:[&_button]:min-h-[40px]"
            >
              <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums", compact && "w-full justify-between")}>
                <dl data-slot="date-range-endpoints" className="m-0 flex flex-wrap items-center gap-2">
                  {(["from", "to"] as const).map((endpoint) => {
                    const date = pending?.[endpoint]
                    const active = !date && (endpoint === "from" || !!pending?.from)
                    return (
                      <div key={endpoint} data-active={active ? "" : undefined} className="flex items-center gap-2">
                        <dt className={date ? "sr-only" : "text-[var(--hui-color-foreground-base-secondary)]"}>
                          {endpoint === "from" ? labels.startDate : labels.endDate}
                        </dt>
                        <dd className={date ? "m-0 font-medium" : "sr-only"}>
                          {date ? formatDateLabel(date, locale) : "—"}
                        </dd>
                        {endpoint === "from" && (
                          <ArrowRightIcon aria-hidden className="size-3.5 text-[var(--hui-color-foreground-base-secondary)] rtl:rotate-180" />
                        )}
                      </div>
                    )
                  })}
                </dl>
                {isRangeComplete(pending) && (
                  <span className="text-[var(--hui-color-foreground-base-secondary)] md:border-s md:border-[var(--hui-color-border-base-primary)] md:ps-3">
                    {describeRangeLength(pending, labels)}
                  </span>
                )}
              </div>
              <div className={cn("ms-auto flex items-center gap-2 [&_button]:min-h-[32px]", compact && "w-full")}>
                {canClear && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="me-auto text-[var(--hui-color-foreground-base-secondary)]"
                    disabled={!pending?.from}
                    onClick={handleClear}
                  >
                    {labels.clear}
                  </Button>
                )}
                <Button type="button" variant="outline" size="sm" className="ms-auto min-w-16 shadow-none" onClick={() => setOpen(false)}>
                  {labels.cancel}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="min-w-16"
                  disabled={!canApply}
                  onClick={() => {
                    if (!canApply) {
                      return
                    }
                    commit(pending)
                    setOpen(false)
                  }}
                >
                  {labels.apply}
                </Button>
              </div>
            </div>
          )}
          <p role="status" aria-live="polite" className="sr-only">
            {announcement}
          </p>
        </CalendarSurface>
      </PickerRoot>
    </div>
  )
}

/** "11 days" for a complete range, nothing otherwise. Counts both endpoints. */
function describeRangeLength(range: DateRange | undefined, labels: DateRangePickerLabels): string {
  if (!range?.from || !range.to) {
    return ""
  }
  const from = new Date(range.from.getFullYear(), range.from.getMonth(), range.from.getDate())
  const to = new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate())
  const days = Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1
  return labels.rangeLength?.(days) ?? ""
}

interface TriggerStyleInput {
  invalid: boolean
}

function triggerClassNames({ invalid }: TriggerStyleInput): string {
  return cn(
    // Sized and typeset like Input and Select, so the trigger lines up with them
    // in a form row.
    "inline-flex h-[var(--hui-density-control-height,36px)] pointer-coarse:min-h-11 pointer-coarse:after:hidden w-full min-w-0 items-center gap-[var(--hui-space-3)] rounded-[var(--hui-radius-control,var(--hui-radius-2))] border text-start text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-field)] [font-size:var(--hui-font-size-control,14px)] [font-weight:var(--hui-font-weight-value,400)] [letter-spacing:var(--hui-letter-spacing-control)] motion-safe:[transition:var(--hui-transition-interactive)]",
    "data-readonly:bg-[var(--hui-color-background-base-secondary)]! disabled:bg-[var(--hui-color-background-base-secondary)]! disabled:border-[var(--hui-color-border-base-primary)] disabled:shadow-none",
    invalid
      ? "border-[var(--hui-color-border-danger-emphasis)] bg-[var(--hui-color-background-field-invalid)]! data-open:shadow-[var(--hui-focus-ring-field-danger)] forced-colors:border-dashed"
      : "border-[var(--hui-color-border-field)] bg-[var(--hui-color-background-field)]! not-data-readonly:not-disabled:not-data-open:hover:border-[var(--hui-color-border-field-hover)] data-open:border-[var(--hui-color-border-accent-emphasis)] data-open:shadow-[var(--hui-focus-ring-field)]"
  )
}

function CalendarSurface({
  compact,
  labels,
  showFooter,
  children,
}: {
  compact: boolean
  labels: DateRangePickerLabels
  showFooter: boolean
  children: React.ReactNode
}) {
  const popupRef = React.useRef<HTMLDivElement>(null)
  // Focus after positioning. Focusing a day during mount can scroll the page to its top.
  const initialFocus = () =>
    popupRef.current?.querySelector<HTMLButtonElement>('td > button[tabindex="0"]') ?? true

  if (!compact) {
    return (
      <PopoverContent
        sticky
        ref={popupRef}
        initialFocus={initialFocus}
        aria-label={labels.calendarTitle}
        align="start"
        sideOffset={8}
        className="flex max-h-[min(90dvh,var(--available-height,90dvh))] max-w-[calc(100vw_-_var(--hui-space-6))] flex-col overflow-hidden rounded-[var(--hui-radius-4)] p-0! [font-size:var(--hui-font-size-small)]"
      >
        {children}
      </PopoverContent>
    )
  }

  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-[var(--hui-z-index-portal)] bg-[var(--hui-color-overlay-black-a5)]" />
      <Dialog.Popup
        ref={popupRef}
        initialFocus={initialFocus}
        data-slot="date-range-dialog"
        className="fixed start-1/2 top-1/2 z-[var(--hui-z-index-portal)] flex max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-soft)] outline-none rtl:translate-x-1/2 [font-size:var(--hui-font-size-small)]"
      >
        <Dialog.Title className={showFooter ? "sr-only" : "m-0 flex min-h-11 items-center px-4 text-sm font-semibold"}>
          {labels.calendarTitle}
        </Dialog.Title>
        {!showFooter && (
          <Dialog.Close
            aria-label={labels.cancel}
            className="absolute end-0 top-0 grid size-11 cursor-pointer place-items-center rounded-[var(--hui-radius-2)] hover:bg-[var(--hui-color-background-base-secondary)]"
          >
            <CloseIcon className="size-4" aria-hidden />
          </Dialog.Close>
        )}
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  )
}

// Short and narrow viewports need the whole available height for the calendar.
function useCompactCalendar(): boolean {
  const query = "(max-width: 47.99rem), (max-height: 30rem)"
  const subscribeNarrow = React.useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryList = window.matchMedia(query)
      mediaQueryList.addEventListener("change", onStoreChange)
      return () => {
        mediaQueryList.removeEventListener("change", onStoreChange)
      }
    },
    []
  )
  const getServerSnapshot = React.useCallback(() => false, [])
  const getSnapshot = React.useCallback(() => window.matchMedia(query).matches, [])

  return React.useSyncExternalStore(subscribeNarrow, getSnapshot, getServerSnapshot)
}

// Re-exported for consumers composing their own surface around the calendar.
export { DateRangeCalendar }
export type { DateRangeCalendarProps } from "./date-range-calendar"
export { DateRangePicker }

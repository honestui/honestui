"use client"

import * as React from "react"
import { Check, LoaderCircle } from "honestui/icons"

import { cn } from "@/lib/utils"
import { PANEL } from "@/registry/default/blocks/components/saas-page"
import { Button } from "@/registry/default/ui/button"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

export const SETTINGS_LAYOUT =
  "mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,21.5rem)] lg:gap-6"

export const SETTINGS_PREVIEW =
  "min-w-0 rounded-[18px] border border-[var(--line)] bg-[var(--neutral)] p-3 lg:sticky lg:top-5 lg:order-2"

export function Group({
  title,
  icon,
  children,
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} className={cn(PANEL, "flex flex-col px-4 sm:px-6")}>
      <h3
        className="flex items-center gap-2 py-4 text-[16px] leading-6 font-semibold tracking-[-0.02em] [&_svg]:size-[18px] [&_svg]:text-[var(--ink-blue)]"
        data-slot="section-heading"
        id={headingId}
      >
        {icon}
        {title}
      </h3>
      <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">{children}</div>
    </section>
  )
}

/** One setting: what it is on the left, its control on the right. */
export function Row({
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
    <div className="relative py-4 sm:py-[18px]">
      <div
        className={cn(
          "flex items-center justify-between gap-x-5 gap-y-3",
          inline ? "max-sm:items-start" : "flex-wrap"
        )}
      >
        <div className={cn("flex flex-1 flex-col gap-0.5", inline ? "min-w-0" : "min-w-[min(100%,12rem)]")}>
          <Label
            className="flex items-center gap-2 text-sm leading-5 font-medium tracking-[-0.006em]"
            htmlFor={labelFor}
            id={labelId}
          >
            {label}
            {changed && (
              <span className="inline-flex shrink-0">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[var(--hui-color-background-accent-emphasis)]"
                />
                <span className="sr-only">(not saved)</span>
              </span>
            )}
          </Label>
          {description && <p className={cn("max-w-[46ch] text-pretty", SECONDARY)}>{description}</p>}
        </div>
        <div
          className={cn(
            "flex min-w-0 max-w-full shrink-0 items-center",
            !inline && "max-sm:w-full",
            inline && "max-sm:pt-0.5"
          )}
        >
          {control}
        </div>
      </div>
      {children}
    </div>
  )
}

export function Changed({
  on,
  className,
  children,
}: {
  on: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "decoration-[1.5px] underline-offset-[3px] motion-safe:transition-[text-decoration-color,box-shadow] motion-safe:duration-200",
        on ? "underline decoration-[var(--hui-color-border-accent-emphasis)]" : "decoration-transparent",
        on &&
          className?.includes("inline-flex") &&
          "no-underline shadow-[inset_0_0_0_1px_var(--hui-color-border-accent-emphasis)]",
        className
      )}
    >
      {children}
    </span>
  )
}

export function SaveBar({
  failure,
  message,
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
  message: string
  dirty: boolean
  problem?: string | null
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
        "sticky bottom-4 z-10 mt-4 flex justify-center motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out",
        !visible && "pointer-events-none invisible translate-y-2 opacity-0"
      )}
      inert={!visible || undefined}
    >
      <div className="flex min-h-13 w-full max-w-[440px] flex-wrap items-center gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--raised)] py-2 ps-4 pe-2 shadow-[var(--float)]">
        <p
          className="flex min-w-0 flex-1 items-center gap-2.5 text-[13px] leading-5 max-sm:basis-full max-sm:pt-1"
          role="status"
        >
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
                    : "bg-[var(--hui-color-background-accent-emphasis)]"
                )}
              />
              <span className="tabular-nums">{problem ? "Fix the field above to save" : message}</span>
            </>
          ) : saving ? (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">Saving changes…</span>
          ) : status === "saved" ? (
            <>
              <Check
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
              />
              Saved
            </>
          ) : status === "restored" ? (
            <>
              <Check
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
              />
              Put back as it was
            </>
          ) : null}
        </p>
        {dirty || saving ? (
          <>
            <Button
              className="ms-auto"
              disabled={saving}
              onClick={onDiscard}
              size="sm"
              type="button"
              variant="ghost"
            >
              Discard
            </Button>
            <Button
              variant="accent"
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

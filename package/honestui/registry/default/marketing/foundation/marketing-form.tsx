"use client"

import * as React from "react"
import { CircleAlert as AlertIcon, CircleCheck as CheckIcon, Loader as LoaderIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"
import { NativeSelect, NativeSelectOption } from "@/registry/default/ui/native-select"
import { Textarea } from "@/registry/default/ui/textarea"

import "./marketing.css"

type FormStatus = "idle" | "submitting" | "success" | "error"

interface MarketingField {
  name: string
  label: string
  type?: "text" | "email" | "tel" | "url" | "textarea" | "select" | "choice"
  description?: string
  placeholder?: string
  defaultValue?: string
  autoComplete?: string
  required?: boolean
  options?: string[]
  /** Short visible names when the submitted values need more detail. */
  optionLabels?: Record<string, string>
  /** Half a row when there is room. */
  half?: boolean
  rows?: number
}

interface MarketingFormProps {
  fields: MarketingField[]
  /** Additional form controls, e.g. the available dates for a call. */
  beforeFields?: React.ReactNode
  onReset?: () => void
  submitLabel: string
  /** Shown beside the action, such as a reply time. */
  note?: React.ReactNode
  success: { title: string; description: React.ReactNode }
  /** Shown when `onSubmit` throws. Say what to do instead. */
  errorMessage?: React.ReactNode
  /** Send the form. Throw to show the error state. */
  onSubmit?: (data: FormData) => Promise<void> | void
  /** Start in a given state. Useful in previews and tests. */
  initialStatus?: FormStatus
  className?: string
}

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(field: MarketingField, data: FormData) {
  const value = String(data.get(field.name) ?? "").trim()
  if (field.required && !value) {
    return field.type === "select" || field.type === "choice"
      ? "Choose one to continue."
      : `Add ${/^[aeiou]/i.test(field.label) ? "an" : "a"} ${field.label.toLowerCase()}.`.replace(
          /\b(an?) (your|the|what|how) /,
          "$2 "
        )
  }
  if (field.type === "email" && value && !EMAIL.test(value)) {
    return "Check the address. It needs an @ and a domain."
  }
  if (field.type === "url" && value) {
    try {
      const url = new URL(value)
      if (url.protocol !== "https:" && url.protocol !== "http:")
        return "Use a web address starting with https:// or http://."
    } catch {
      return "Enter a full address, such as https://example.com."
    }
  }
  return null
}

/**
 * Labels stay visible, errors say what to do, and the form keeps its place on
 * the page when it turns into a confirmation.
 */
function MarketingForm({
  fields,
  beforeFields,
  onReset,
  submitLabel,
  note,
  success,
  errorMessage = "That did not send. Your answers are still here, so try again in a moment.",
  onSubmit = pretendToSend,
  initialStatus = "idle",
  className,
}: MarketingFormProps) {
  const [status, setStatus] = React.useState<FormStatus>(initialStatus)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const formRef = React.useRef<HTMLFormElement>(null)
  const successRef = React.useRef<HTMLHeadingElement>(null)
  const sentRef = React.useRef(false)
  const done = status === "success"

  React.useEffect(() => {
    if (done && sentRef.current) successRef.current?.focus()
  }, [done])

  const focusField = (name: string) => {
    const control = formRef.current?.elements.namedItem(name)
    const target = control instanceof RadioNodeList ? control[0] : control
    if (target instanceof HTMLElement) target.focus()
  }

  const clearError = (name: string) =>
    setErrors((current) => {
      if (!current[name]) return current
      const rest = { ...current }
      delete rest[name]
      return rest
    })

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === "submitting") return

    const data = new FormData(event.currentTarget)
    const found: Record<string, string> = {}
    for (const field of fields) {
      const message = validate(field, data)
      if (message) found[field.name] = message
    }
    setErrors(found)
    const first = fields.find((field) => found[field.name])
    if (first) {
      setStatus("idle")
      focusField(first.name)
      return
    }

    setStatus("submitting")
    sentRef.current = true
    try {
      await onSubmit(data)
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  return (
    <div
      data-slot="marketing-form"
      className={cn("mkt-form @container/contact grid min-w-0 [overflow-wrap:anywhere]", className)}
    >
      <form
        ref={formRef}
        noValidate
        inert={done}
        aria-busy={status === "submitting" || undefined}
        aria-hidden={done || undefined}
        onSubmit={handleSubmit}
        onReset={onReset}
        className={cn(
          "grid content-start gap-x-4 gap-y-5 [grid-area:1/1] @min-[27rem]/contact:grid-cols-2",
          done && "invisible"
        )}
      >
        {beforeFields && (
          <fieldset
            disabled={status === "submitting"}
            className="m-0 min-w-0 border-0 p-0 @min-[27rem]/contact:col-span-2"
          >
            {beforeFields}
          </fieldset>
        )}
        {fields.map((field) => (
          <FormField
            key={field.name}
            field={field}
            disabled={status === "submitting"}
            error={errors[field.name]}
            onEdit={() => clearError(field.name)}
          />
        ))}

        <div className="pt-1 @min-[27rem]/contact:col-span-2">
          <div aria-live="polite">
            {status === "error" && (
              <p className="mkt-swap m-0 mb-4 flex gap-2.5 rounded-(--mkt-radius-control) bg-(--hui-color-background-danger-primary) px-4 py-3 text-[0.9375rem] leading-6 text-(--mkt-ink)">
                <AlertIcon
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-(--hui-color-foreground-danger-primary)"
                />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>
          <div className="flex flex-col gap-x-5 gap-y-3 @min-[27rem]/contact:flex-row @min-[27rem]/contact:items-center">
            <Button
              type="submit"
              size="lg"
              aria-disabled={status === "submitting" || undefined}
              className="relative max-w-full shrink-0 rounded-xl text-balance whitespace-normal [font-size:0.9375rem] aria-disabled:cursor-progress w-full @min-[27rem]/contact:w-fit"
            >
              {/* The label keeps its width, so the button does not resize. */}
              <span className={cn(status === "submitting" && "opacity-0")}>
                {status === "error" ? "Try again" : submitLabel}
              </span>
              {status === "submitting" && (
                <span className="absolute inset-0 inline-flex items-center justify-center">
                  <LoaderIcon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
                  <span className="sr-only">Sending</span>
                </span>
              )}
            </Button>
            {note && <p className="mkt-meta">{note}</p>}
          </div>
        </div>
      </form>

      {done && (
        <div role="status" className="mkt-swap flex flex-col items-start justify-center [grid-area:1/1]">
          <span className="inline-flex size-12 items-center justify-center rounded-full bg-(--mkt-accent-wash) text-(--mkt-accent-ink)">
            <CheckIcon aria-hidden="true" className="size-7" strokeWidth={1.5} />
          </span>
          <h3
            ref={successRef}
            tabIndex={-1}
            data-slot="form-success"
            className="mkt-heading mt-6 text-(--mkt-ink) [font-size:clamp(1.500rem,1.250rem+1vw,2rem)] outline-none"
          >
            {success.title}
          </h3>
          <div className="mkt-lead mt-3 w-full max-w-[26rem]">{success.description}</div>
          <Button
            variant="outline"
            size="lg"
            className="mt-7 [font-size:0.9375rem]"
            onClick={() => {
              formRef.current?.reset()
              sentRef.current = false
              setStatus("idle")
              const first = fields[0]
              if (first) requestAnimationFrame(() => focusField(first.name))
            }}
          >
            Send another
          </Button>
        </div>
      )}
    </div>
  )
}

function FormField({
  field,
  disabled,
  error,
  onEdit,
}: {
  field: MarketingField
  disabled: boolean
  error?: string
  onEdit: () => void
}) {
  const id = React.useId()
  const span = field.half ? undefined : "@min-[27rem]/contact:col-span-2"
  const optional = !field.required && <span className="text-(--mkt-ink-soft) [font-weight:400]">Optional</span>

  if (field.type === "choice") {
    return (
      <fieldset
        disabled={disabled}
        data-choice={field.name}
        className={cn("m-0 min-w-0 border-0 p-0", span)}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        <legend className="mb-2.5 flex gap-2 p-0 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]">
          {field.label} {optional}
        </legend>
        <div className="flex flex-wrap gap-2">
          {field.options?.map((option) => (
            <label
              key={option}
              className="relative inline-flex min-h-11 max-w-full cursor-pointer items-center rounded-(--mkt-radius-control) px-3 text-[0.875rem] leading-6 tracking-[-0.005em] text-(--mkt-ink) shadow-[inset_0_0_0_0.5px_var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] transition-[box-shadow,background-color] duration-200 hover:bg-(--mkt-wash) has-checked:bg-(--mkt-accent-wash) has-checked:shadow-none has-checked:ring-1 has-checked:ring-(--mkt-accent-ink) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--mkt-accent) motion-reduce:transition-none"
            >
              <input
                type="radio"
                required={field.required}
                aria-describedby={error ? `${id}-error` : undefined}
                name={field.name}
                value={option}
                defaultChecked={field.defaultValue === option}
                onChange={onEdit}
                className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
              />
              <CheckIcon
                aria-hidden="true"
                strokeWidth={2.25}
                className="me-1.5 size-4 shrink-0 rounded-full border border-(--mkt-line) text-transparent peer-checked:border-transparent peer-checked:bg-(--mkt-accent-ink) peer-checked:text-(--mkt-paper)"
              />
              {field.optionLabels?.[option] ?? option}
            </label>
          ))}
        </div>
        {error && (
          <p
            id={`${id}-error`}
            className="m-0 mt-2 text-[0.875rem] leading-5 text-(--hui-color-foreground-danger-primary)"
          >
            {error}
          </p>
        )}
      </fieldset>
    )
  }

  return (
    <Field name={field.name} invalid={Boolean(error)} className={cn("gap-2", span)}>
      <FieldLabel className="[font-size:0.9375rem] [letter-spacing:-0.008em] [line-height:1.5rem]">
        {field.label} {optional}
      </FieldLabel>
      {field.type === "textarea" ? (
        <FieldControl
          defaultValue={field.defaultValue}
          disabled={disabled}
          required={field.required}
          onChange={onEdit}
          placeholder={field.placeholder}
          render={(props) => (
            <Textarea
              {...(props as React.ComponentProps<"textarea">)}
              rows={field.rows ?? 4}
              placeholder={field.placeholder}
              className="resize-y"
            />
          )}
        />
      ) : field.type === "select" ? (
        <NativeSelect
          disabled={disabled}
          size="lg"
          name={field.name}
          required={field.required}
          defaultValue={field.defaultValue ?? ""}
          onChange={onEdit}
        >
          <NativeSelectOption value="">{field.placeholder ?? "Choose one"}</NativeSelectOption>
          {field.options?.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {field.optionLabels?.[option] ?? option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <Input
          disabled={disabled}
          size="lg"
          type={field.type ?? "text"}
          defaultValue={field.defaultValue}
          required={field.required}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          onChange={onEdit}
        />
      )}
      {field.description && !error && <FieldDescription>{field.description}</FieldDescription>}
      <FieldError match={Boolean(error)}>{error}</FieldError>
    </Field>
  )
}

export { MarketingForm }
export type { FormStatus, MarketingField, MarketingFormProps }

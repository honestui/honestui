"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  LoaderCircle as LoaderCircleIcon,
  X as CloseIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"
import { Checkbox } from "../../components/ui/checkbox.js"
import { Input } from "../../components/ui/input.js"
import { Radio, RadioGroup } from "../../components/ui/radio-group.js"

export type ApprovalOption = {
  value: string
  label: string
}

export type ApprovalQuestion = {
  id: string
  /** The question, in the agent's words. */
  prompt: string
  /** "single" offers one choice. "multiple" offers any number. */
  type: "single" | "multiple"
  options: ApprovalOption[]
  /** Adds a text field for an answer that is not among the options. */
  allowCustom?: boolean
  /** A required question cannot be skipped, and Send waits for it. */
  required?: boolean
}

export type ApprovalAnswer = {
  /** The `value` of each chosen option. */
  selected: string[]
  /** The typed answer, trimmed. Empty when nothing was typed. */
  custom: string
}

/** Every question's answer, keyed by question `id`. Skipped questions are present and empty. */
export type ApprovalAnswers = Record<string, ApprovalAnswer>

export type ApprovalCardLabels = {
  back: string
  skip: string
  continue: string
  send: string
  sending: string
  dismiss: string
  customAnswer: string
  customPlaceholder: string
  step: (current: number, total: number) => string
  /** Shown beside a disabled Send, so the reason is never a guess. */
  incomplete: string
  /** The same reason when the card asks one question. */
  incompleteSingle: string
  /** Shown beside a disabled Continue on a required question. */
  required: string
  submitted: string
  error: string
}

export const defaultApprovalCardLabels: ApprovalCardLabels = {
  back: "Back",
  skip: "Skip",
  continue: "Continue",
  send: "Send",
  sending: "Sending…",
  dismiss: "Dismiss",
  customAnswer: "Another answer",
  customPlaceholder: "Something else…",
  step: (current, total) => `Question ${current} of ${total}`,
  incomplete: "Answer at least one question to send.",
  incompleteSingle: "Choose an answer to send.",
  required: "This question needs an answer to continue.",
  submitted: "Answers sent.",
  error: "The answers were not sent. Your choices are still here, so you can send again.",
}

/** The card's text styles and plate, shared with Input Request so the two read as one family. */
export const approvalBodyText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

export const approvalMetaText =
  "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"

export const approvalCardFrame =
  "w-full min-w-0 overflow-hidden text-[var(--hui-color-foreground-base-primary)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]"

const bodyText = approvalBodyText
const metaText = approvalMetaText

const emptyAnswer: ApprovalAnswer = { selected: [], custom: "" }

function isAnswered(answer: ApprovalAnswer | undefined) {
  return Boolean(answer && (answer.selected.length > 0 || answer.custom.trim() !== ""))
}

export type ApprovalCardProps = Omit<React.ComponentProps<"div">, "children" | "onSubmit"> & {
  questions: ApprovalQuestion[]
  /**
   * Receives every answer when the person presses Send. Return a promise to
   * show progress; if it rejects, the card keeps the answers and offers Send again.
   */
  onSubmit: (answers: ApprovalAnswers) => void | Promise<void>
  /** Called when the person closes the card. Without it, no close button is shown. */
  onDismiss?: () => void
  labels?: Partial<ApprovalCardLabels>
}

/**
 * Questions an agent asks before it acts, one at a time. Nothing is sent
 * until the person presses Send on the last question.
 */
function ApprovalCard({
  questions,
  onSubmit,
  onDismiss,
  labels: labelsProp,
  className,
  ...props
}: ApprovalCardProps) {
  const labels = React.useMemo(
    () => ({ ...defaultApprovalCardLabels, ...labelsProp }),
    [labelsProp]
  )
  const [index, setIndex] = React.useState(0)
  const [answers, setAnswers] = React.useState<ApprovalAnswers>({})
  const [phase, setPhase] = React.useState<"editing" | "submitting" | "submitted" | "error">(
    "editing"
  )
  const rootRef = React.useRef<HTMLDivElement>(null)
  const primaryRef = React.useRef<HTMLButtonElement>(null)
  const promptId = React.useId()
  const customId = React.useId()

  const question = questions[Math.min(index, questions.length - 1)]
  const isLast = index >= questions.length - 1
  const answer = (question && answers[question.id]) ?? emptyAnswer
  const answered = isAnswered(answer)
  const isSubmitting = phase === "submitting"
  const canSend =
    questions.some((item) => isAnswered(answers[item.id])) &&
    questions.every((item) => !item.required || isAnswered(answers[item.id]))

  // Sending removes the focused button. Hold focus on the card so it does not
  // fall back to the top of the page.
  React.useEffect(() => {
    if (phase === "submitted") rootRef.current?.focus()
  }, [phase])

  // Going back to the first question removes Back while it has focus.
  const refocusAfterBack = React.useRef(false)
  React.useEffect(() => {
    if (!refocusAfterBack.current) return
    refocusAfterBack.current = false
    const primary = primaryRef.current
    if (primary && !primary.disabled) primary.focus()
    else rootRef.current?.focus()
  }, [index])

  if (!question) return null

  // Whenever the primary button is disabled, say why beside it.
  const disabledReason = isLast
    ? canSend
      ? null
      : questions.length === 1
        ? labels.incompleteSingle
        : labels.incomplete
    : question.required && !answered
      ? labels.required
      : null

  const updateAnswer = (next: ApprovalAnswer) => {
    setAnswers((current) => ({ ...current, [question.id]: next }))
    if (phase === "error") setPhase("editing")
  }

  const submit = async () => {
    const result: ApprovalAnswers = {}
    for (const item of questions) {
      const given = answers[item.id] ?? emptyAnswer
      result[item.id] = { selected: given.selected, custom: given.custom.trim() }
    }

    setPhase("submitting")
    try {
      await onSubmit(result)
      setPhase("submitted")
    } catch {
      setPhase("error")
    }
  }

  const cardFrame = approvalCardFrame

  if (phase === "submitted") {
    return (
      <div
        ref={rootRef}
        tabIndex={-1}
        data-hui-ai=""
        data-slot="approval-card"
        data-phase={phase}
        className={cn(cardFrame, "p-[var(--hui-space-5)]", bodyText, className)}
        {...props}
      >
        <p role="status" className="m-0 flex items-center gap-[var(--hui-space-3)]">
          <CircleCheckIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
          />
          {labels.submitted}
        </p>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-hui-ai=""
      data-slot="approval-card"
      data-phase={phase}
      className={cn(cardFrame, bodyText, className)}
      {...props}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-start gap-[var(--hui-space-3)]">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            {questions.length > 1 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p
                  aria-live="polite"
                  className={cn("m-0 text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-weight:var(--hui-font-weight-medium)]", metaText)}
                >
                  {labels.step(Math.min(index + 1, questions.length), questions.length)}
                </p>
                  <span
                    aria-hidden="true"
                    className="block h-1 w-20 overflow-hidden rounded-full bg-[var(--hui-neutral-4)]"
                    style={{
                      maskImage: questions.length <= 10
                        ? `repeating-linear-gradient(90deg, black 0 calc(${100 / questions.length}% - 2px), transparent calc(${100 / questions.length}% - 2px) ${100 / questions.length}%)`
                        : undefined,
                    }}
                  >
                    <span
                      className="block h-full bg-[var(--hui-color-foreground-base-primary)] motion-safe:transition-[width]"
                      style={{ width: `${Math.min(1, (index + 1) / questions.length) * 100}%` }}
                    />
                  </span>
              </div>
            )}
            <p
              id={promptId}
              className="m-0 break-words text-pretty text-[var(--hui-color-foreground-base-primary)] [font-size:19px] [font-weight:580] [letter-spacing:-0.024em] [line-height:25px]"
            >
              {question.prompt}
            </p>
          </div>
          {onDismiss && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={labels.dismiss}
              onClick={onDismiss}
              className="-mt-1.5 text-[var(--hui-color-foreground-base-secondary)]"
            >
              <CloseIcon aria-hidden="true" />
            </Button>
          )}
        </div>

        {question.type === "single" ? (
          <RadioGroup
            key={`${question.id}-options`}
            aria-labelledby={promptId}
            disabled={isSubmitting}
            value={answer.selected[0] ?? ""}
            onValueChange={(value) => updateAnswer({ selected: [String(value)], custom: "" })}
            className="gap-[var(--hui-space-3)]"
          >
            {question.options.map((option) => (
              <OptionRow key={option.value} label={option.label}>
                {(labelId) => <Radio value={option.value} aria-labelledby={labelId} />}
              </OptionRow>
            ))}
          </RadioGroup>
        ) : (
          <div
            key={`${question.id}-options`}
            role="group"
            aria-labelledby={promptId}
            className="flex flex-col gap-[var(--hui-space-3)]"
          >
            {question.options.map((option) => (
              <OptionRow key={option.value} label={option.label}>
                {(labelId) => (
                  <Checkbox
                    aria-labelledby={labelId}
                    disabled={isSubmitting}
                    checked={answer.selected.includes(option.value)}
                    onCheckedChange={(checked) =>
                      updateAnswer({
                        ...answer,
                        selected: checked
                          ? [...answer.selected, option.value]
                          : answer.selected.filter((value) => value !== option.value),
                      })
                    }
                  />
                )}
              </OptionRow>
            ))}
          </div>
        )}

        {question.allowCustom && (
          <div key={`${question.id}-custom`} className="flex flex-col gap-1.5">
            <label
              htmlFor={customId}
              className={cn("text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-medium)]", metaText)}
            >
              {labels.customAnswer}
            </label>
            <Input
              id={customId}
              placeholder={labels.customPlaceholder}
              disabled={isSubmitting}
              value={answer.custom}
              onChange={(event) =>
                updateAnswer({
                  // A single-choice question holds one answer: typed or picked, not both.
                  selected: question.type === "single" ? [] : answer.selected,
                  custom: event.target.value,
                })
              }
            />
          </div>
        )}

        {phase === "error" && (
          <p role="alert" className="m-0 flex items-start gap-[var(--hui-space-3)]">
            <CircleAlertIcon
              strokeWidth={1.5}
              strokeLinecap="round"
              aria-hidden="true"
              className="mt-[var(--hui-space-1)] size-4 shrink-0 text-[var(--hui-color-foreground-danger-primary)]"
            />
            <span className="min-w-0 break-words">{labels.error}</span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] px-5 py-3.5">
        {disabledReason && (
          <p
            className={cn(
              "m-0 me-auto min-w-[9rem] flex-1 text-pretty text-[var(--hui-color-foreground-base-secondary)]",
              metaText
            )}
          >
            {disabledReason}
          </p>
        )}
        {index > 0 && (
          <Button
            variant="ghost"
            disabled={isSubmitting}
            onClick={() => {
              // Back disappears on the first question; keep focus in the footer.
              if (index === 1) refocusAfterBack.current = true
              setIndex(index - 1)
            }}
          >
            {labels.back}
          </Button>
        )}
        {isLast ? (
          // aria-disabled while sending, so the pressed button keeps focus.
          <Button
            ref={primaryRef}
            disabled={!canSend}
            aria-disabled={isSubmitting || undefined}
            className="aria-disabled:cursor-progress"
            onClick={() => {
              if (!isSubmitting) void submit()
            }}
          >
            {isSubmitting && (
              <LoaderCircleIcon aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
            )}
            {isSubmitting ? labels.sending : labels.send}
          </Button>
        ) : answered || question.required ? (
          <Button ref={primaryRef} disabled={!answered} onClick={() => setIndex(index + 1)}>
            {labels.continue}
            <ArrowRightIcon aria-hidden="true" className="rtl:-scale-x-100" />
          </Button>
        ) : (
          <Button ref={primaryRef} variant="secondary" onClick={() => setIndex(index + 1)}>
            {labels.skip}
          </Button>
        )}
      </div>
    </div>
  )
}

function OptionRow({
  label,
  children,
}: {
  label: string
  /** Renders the control. It is named by `labelId`, because the label alone does not name it. */
  children: (labelId: string) => React.ReactNode
}) {
  const labelId = React.useId()

  return (
    <label className="flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-3.5 py-2.5 [font-size:15px] motion-safe:[transition:var(--hui-transition-interactive)] not-has-data-checked:hover:bg-[var(--hui-color-background-base-primary-hover)] has-data-checked:border-[var(--hui-accent-7)] has-data-checked:bg-[var(--hui-accent-2)] has-data-checked:[font-weight:var(--hui-font-weight-medium)] has-disabled:cursor-not-allowed has-data-disabled:cursor-not-allowed">
      {children(labelId)}
      <span id={labelId} className="min-w-0 break-words">
        {label}
      </span>
    </label>
  )
}

export { ApprovalCard, OptionRow as ApprovalOptionRow }

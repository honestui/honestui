"use client"

import * as React from "react"

import { GuardrailNotice, RedactedText, type GuardrailEvent } from "@/registry/honest-ai/ai/guardrail-notice"

// The text as the reader may see it. The original number is not in it.
const text = "The customer asked for a call back on ••••••••••• before Friday."
const start = text.indexOf("•")
const ranges = [{ start, end: text.lastIndexOf("•") + 1, eventId: "phone" }]

const events: GuardrailEvent[] = [
  {
    id: "phone",
    action: "masked",
    category: "phone",
    categoryLabel: "Phone number",
    placeholder: "phone",
    rule: "pii.phone",
    reason: "Phone numbers are hidden until someone needs them.",
    severity: "low",
    source: "Customer message",
    revealable: true,
  },
]

/** A timer stands in for your server. It refuses the first Reveal and allows the second. */
export default function GuardrailNoticeReveal() {
  const attempts = React.useRef(0)

  function reveal() {
    attempts.current += 1
    const isRefused = attempts.current === 1
    return new Promise<string>((resolve, reject) =>
      window.setTimeout(() => (isRefused ? reject(new Error("No access")) : resolve("+1 415 555 0142")), 600),
    )
  }

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-primary)]">
      <p className="m-0 [font-size:var(--hui-font-size-regular)] [line-height:22px]">
        <RedactedText text={text} ranges={ranges} events={events} onReveal={reveal} />
      </p>
      <GuardrailNotice events={events} />
    </div>
  )
}

"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/registry/default/ui/accordion"

import type { MarketingQuestion } from "./types"

import "./marketing.css"

interface QuestionListProps {
  questions: MarketingQuestion[]
  /** Open this question at first. */
  defaultOpen?: number
  /** Opens every question at first, such as for search results. */
  openAll?: boolean
  /** Marks this text wherever it appears in a question. */
  variant?: "rows" | "cards"
  highlight?: string
  /** Supply both to control the expanded rows from a parent. */
  value?: string[]
  onValueChange?: (next: string[]) => void
  className?: string
}

function marked(text: string, needle?: string) {
  const query = needle?.trim()
  if (!query) return text
  const lower = text.toLowerCase()
  const find = query.toLowerCase()
  const parts: React.ReactNode[] = []
  let from = 0
  let at = lower.indexOf(find)
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="rounded-[3px] bg-(--mkt-accent-wash) px-0.5 text-(--mkt-accent-ink)">
        {text.slice(at, at + find.length)}
      </mark>
    )
    from = at + find.length
    at = lower.indexOf(find, from)
  }
  if (from < text.length) parts.push(text.slice(from))
  return parts
}

/** Questions as rows with a full-width click area. */
function QuestionList({
  questions,
  defaultOpen,
  openAll,
  variant,
  highlight,
  value,
  onValueChange,
  className,
}: QuestionListProps) {
  return (
    <Accordion
      multiple
      value={value}
      onValueChange={(next) => onValueChange?.(next.map(String))}
      defaultValue={
        openAll
          ? questions.map((_, index) => String(index))
          : defaultOpen === undefined
            ? undefined
            : [String(defaultOpen)]
      }
      className={cn(variant === "cards" ? "grid gap-2.5" : "border-y border-(--mkt-line)", className)}
    >
      {questions.map((item, index) => (
        <AccordionItem
          key={item.question}
          value={String(index)}
          className={cn(
            "border-(--mkt-line)",
            variant === "cards" && "rounded-[17px] border bg-(--mkt-frame) px-4 last:border-b sm:px-6"
          )}
        >
          <AccordionTrigger
            className={cn(
              "gap-4 rounded-[4px] py-5.5 [font-weight:520] [&>svg]:size-5! [&>svg]:stroke-[1.5]! [&>svg]:text-(--mkt-ink-soft)! [font-size:clamp(1rem,0.9rem+0.3vw,1.125rem)] [letter-spacing:-0.01em] [line-height:1.5rem]",
              variant === "cards" &&
                "py-5 text-base! leading-snug! tracking-[-0.014em] sm:py-6 sm:text-[1.125rem]!"
            )}
          >
            <span>{marked(item.question, highlight)}</span>
          </AccordionTrigger>
          <AccordionPanel className="mkt-body max-w-[40rem] pe-4 pb-6 sm:pe-10 [&_a]:mkt-link [&_p+p]:mt-3 [&_p]:m-0">
            {item.answer}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export { QuestionList }
export type { QuestionListProps }

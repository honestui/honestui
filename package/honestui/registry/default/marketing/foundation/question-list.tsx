"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"

import type { MarketingQuestion } from "./types"

import "./marketing.css"

interface QuestionListProps {
  questions: MarketingQuestion[]
  /** Open this question at first. */
  defaultOpen?: number
  className?: string
}

/** Questions as rows with a full-width click area. */
function QuestionList({ questions, defaultOpen, className }: QuestionListProps) {
  return (
    <Accordion
      multiple
      defaultValue={defaultOpen === undefined ? undefined : [String(defaultOpen)]}
      className={cn("border-y-[0.5px] border-(--mkt-line-strong)", className)}
    >
      {questions.map((item, index) => (
        <AccordionItem
          key={item.question}
          value={String(index)}
          className="border-(--mkt-line-strong)"
        >
          <AccordionTrigger className="gap-6 rounded-[4px] py-5.5 [font-size:1.0625rem] [letter-spacing:-0.014em] [line-height:1.5rem]">
            {item.question}
          </AccordionTrigger>
          <AccordionPanel className="mkt-body max-w-[40rem] pe-8 pb-7 [&_a]:mkt-link [&_p+p]:mt-3 [&_p]:m-0">
            {item.answer}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export { QuestionList }
export type { QuestionListProps }

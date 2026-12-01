"use client"

import * as React from "react"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/default/ui/accordion"
import { Button } from "@/registry/default/ui/button"

const sections = [
  {
    value: "included",
    title: "What is included?",
    content: "Unlimited projects, 20 GB of storage, and priority support.",
  },
  {
    value: "limits",
    title: "Are there usage limits?",
    content: "Each workspace can run 50 exports a month.",
  },
  {
    value: "refunds",
    title: "Can I get a refund?",
    content: "Yes, within 14 days of your first payment.",
  },
]

export default function AccordionControlledDemo() {
  const [open, setOpen] = React.useState<string[]>(["included"])
  const allOpen = open.length === sections.length

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {open.length} of {sections.length} open
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            setOpen(allOpen ? [] : sections.map((section) => section.value))
          }
        >
          {allOpen ? "Close all" : "Open all"}
        </Button>
      </div>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {sections.map((section) => (
          <AccordionItem key={section.value} value={section.value}>
            <AccordionTrigger>{section.title}</AccordionTrigger>
            <AccordionPanel>{section.content}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

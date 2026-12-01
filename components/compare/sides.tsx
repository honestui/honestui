"use client"

import { createContext, useContext, useState, type PointerEvent, type ReactNode } from "react"

import landing from "@/components/landing/landing.module.css"
import styles from "@/components/compare/compare.module.css"
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion"
import { Switch } from "@/components/ui/switch"

const SidesContext = createContext<{ name: string; other: boolean; setOther: (other: boolean) => void } | null>(null)

/** The sea is on one library's side at a time, everywhere on the page at once. */
export function Sides({ children, name }: { children: ReactNode; name: string }) {
  const [other, setOther] = useState(false)

  return (
    <SidesContext value={{ name, other, setOther }}>
      <div className={styles.sides} data-side={other ? "other" : "honest"}>
        {children}
      </div>
    </SidesContext>
  )
}

/** Off is HonestUI, on is the other library. */
export function SideSwitch({ className }: { className?: string }) {
  const sides = useContext(SidesContext)
  if (!sides) return null

  return (
    <Switch
      aria-label={`Highlight ${sides.name} instead of HonestUI`}
      checked={sides.other}
      className={className}
      onCheckedChange={sides.setOther}
    />
  )
}

function follow(event: PointerEvent<HTMLElement>) {
  const row = (event.target as Element).closest<HTMLElement>("[data-slot=accordion-item]")
  if (!row) return
  const box = row.getBoundingClientRect()
  row.style.setProperty("--x", `${event.clientX - box.x}px`)
  row.style.setProperty("--y", `${event.clientY - box.y}px`)
}

/** The landing page's questions, with this comparison's answers. */
export function CommonQuestions({ items }: { items: { answer: ReactNode; question: string }[] }) {
  return (
    <Accordion
      className={landing.questions}
      collapsible
      defaultValue={items[0]?.question}
      hiddenUntilFound
      onPointerDown={follow}
      onPointerMove={follow}
      type="single"
    >
      {items.map(({ answer, question }) => (
        <AccordionItem className={landing.question} key={question} value={question}>
          <AccordionTrigger className={landing.questionTrigger}>{question}</AccordionTrigger>
          <AccordionPanel className={landing.answer}>
            <div className={styles.answer}>{answer}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

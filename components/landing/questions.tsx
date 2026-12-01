"use client"

import { useId, useState, type PointerEvent, type ReactNode } from "react"

import { InstallCommand } from "@/components/landing/install-command"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion"
import { Switch } from "@/components/ui/switch"
import { HOME_FAQ } from "@/lib/home-faq"
import { absoluteUrl } from "@/lib/utils"

/** A real switch beside what a screen reader is told about it. */
function SpokenSwitch() {
  const [on, setOn] = useState(true)
  const id = useId()
  return (
    <div className={styles.spoken}>
      <div>
        <label htmlFor={id}>Email alerts</label>
        <Switch checked={on} id={id} onCheckedChange={setOn} />
      </div>
      <dl>
        <div>
          <dt>Role</dt>
          <dd>switch</dd>
        </div>
        <div>
          <dt>Name</dt>
          <dd>Email alerts</dd>
        </div>
        <div>
          <dt>State</dt>
          <dd>{on ? "on" : "off"}</dd>
        </div>
      </dl>
    </div>
  )
}

function Commands({ items }: { items: string[] }) {
  return (
    <div className={styles.commands}>
      {items.map((item) => (
        <InstallCommand command={item} key={item} sea />
      ))}
    </div>
  )
}

/** What each answer rests on, shown next to it. */
const EVIDENCE: Record<string, ReactNode> = {
  "What is Honest UI?": (
    <div className={styles.copied}>
      <code>npx honestui@latest add switch</code>
      <p>
        <code>components/ui/switch.tsx</code> <span>Yours to edit</span>
      </p>
    </div>
  ),
  "Is Honest UI free?": <p className={styles.price}>$0</p>,
  "How do I add Honest UI to a React project?": (
    <Commands items={["npx honestui@latest init", "npx honestui@latest add button"]} />
  ),
  "Which frameworks does Honest UI work with?": (
    <ul className={styles.frameworks}>
      {["Next.js", "Vite", "TanStack Start", "React Router", "Astro", "Laravel"].map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  ),
  "How is Honest UI different from shadcn/ui?": (
    <dl className={styles.versus}>
      <div>
        <dt>Source you own</dt>
        <dd>Both</dd>
      </div>
      <div>
        <dt>Larger ecosystem</dt>
        <dd>shadcn/ui</dd>
      </div>
      <div>
        <dt>Own charts, icons, and shaders</dt>
        <dd>Honest UI</dd>
      </div>
    </dl>
  ),
  "Are Honest UI components accessible?": <SpokenSwitch />,
  "Can AI coding agents use Honest UI?": <Commands items={[absoluteUrl("/mcp"), absoluteUrl("/llms.txt")]} />,
}

/** Where the pointer is in its row. The dots gather there, and the color floods out from there. */
function follow(event: PointerEvent<HTMLElement>) {
  const row = (event.target as Element).closest<HTMLElement>("[data-slot=accordion-item]")
  if (!row) return
  const box = row.getBoundingClientRect()
  row.style.setProperty("--x", `${event.clientX - box.x}px`)
  row.style.setProperty("--y", `${event.clientY - box.y}px`)
}

/** Closed answers stay in the page, so search, find in page, and agents can read them. */
export function Questions() {
  return (
    <Accordion
      className={styles.questions}
      collapsible
      defaultValue={HOME_FAQ[0].question}
      hiddenUntilFound
      onPointerDown={follow}
      onPointerMove={follow}
      type="single"
    >
      {HOME_FAQ.map(({ question, answer, links }) => (
        <AccordionItem className={styles.question} key={question} value={question}>
          <AccordionTrigger className={styles.questionTrigger}>{question}</AccordionTrigger>
          <AccordionPanel className={styles.answer}>
            <div className={styles.answerCopy}>
              <p>{answer}</p>
              {links?.map((link) => (
                <IntentLink className={styles.seaButton} data-label={link.label} href={link.href} key={link.href}>
                  {link.label}
                </IntentLink>
              ))}
            </div>
            <div className={styles.evidence}>{EVIDENCE[question]}</div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"

import { InstallCommand } from "@/components/landing/install-command"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"

const NAMES = ["button", "dialog", "slider", "table", "select", "switch"]
const TURN_MS = 2200

/** The last line of the page names a real component, and the command installs the one it names. */
export function Start() {
  const ref = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const [held, setHeld] = useState(false)
  const [visible, setVisible] = useState(false)
  const [taken, setTaken] = useState(false)
  const name = NAMES[step % NAMES.length]
  const last = step > 0 ? NAMES[(step - 1) % NAMES.length] : null
  // Once round, back to the first, then still. Choosing one ends it sooner.
  const running = visible && !held && !taken && step < NAMES.length

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!running || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timeout = window.setTimeout(() => setStep((current) => current + 1), TURN_MS)
    return () => window.clearTimeout(timeout)
  }, [running, step])

  // Nothing changes under a pointer that is about to press, or under the keyboard.
  const hold = {
    onBlur: () => setHeld(false),
    onFocus: () => setHeld(true),
    onPointerEnter: () => setHeld(true),
    onPointerLeave: () => setHeld(false),
  }

  return (
    <section aria-labelledby="start-title" className={styles.start} ref={ref}>
      <div className={styles.startLine}>
        <h2 id="start-title">
          Start with one<span className="sr-only"> component.</span>
        </h2>
        <button
          aria-label={`${name}. Show another component`}
          className={styles.startName}
          onClick={() => {
            setTaken(true)
            setStep((current) => current + 1)
          }}
          type="button"
          {...hold}
        >
          {last ? (
            <span aria-hidden="true" className={styles.nameOut} key={`out-${step}`}>
              {last}.
            </span>
          ) : null}
          <span className={styles.nameIn} data-turned={step > 0 || undefined} key={`in-${step}`}>
            {name}.
          </span>
        </button>
      </div>
      <div className={styles.startBar} {...hold}>
        <p>Free and open source under the MIT license.</p>
        <div className={styles.actions}>
          <IntentLink className={styles.seaButton} data-label="Get started" href="/docs/get-started">
            Get started
          </IntentLink>
          <InstallCommand command={`npx honestui@latest add ${name}`} sea />
        </div>
      </div>
    </section>
  )
}

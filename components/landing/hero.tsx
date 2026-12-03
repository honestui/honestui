"use client"

import { useState } from "react"

import { HERO_ACTIONS_ID } from "@/components/landing/hero-actions"
import { InstallCommand } from "@/components/landing/install-command"
import { IntentLink } from "@/components/landing/intent-link"
import styles from "@/components/landing/landing.module.css"
import { Tide } from "@/components/landing/tide"
import { Switch } from "@/components/ui/switch"

function Word({ children, serif }: { children: string; serif?: boolean }) {
  return (
    <span className={styles.word}>
      <span className={serif ? styles.serif : undefined}>{children}</span>
    </span>
  )
}

/**
 * The headline works. Its double o is the library's own Switch, which lets the
 * sea in and out, and the code at the end of the next line is that Switch's.
 */
export function Hero() {
  const [on, setOn] = useState(true)

  return (
    <div className={styles.hero} data-dry={on ? undefined : ""}>
      <Tide hero />
      <section aria-labelledby="hero-title" className={styles.heroCopy}>
        <h1 className="sr-only" id="hero-title">
          Honest UI: Good interfaces. Honest code.
        </h1>
        <div className={styles.title}>
          <div data-line="">
            <span aria-hidden="true">
              <Word>G</Word>
            </span>
            <Switch aria-label="Sea" checked={on} className={styles.titleSwitch} onCheckedChange={setOn} />
            <span aria-hidden="true">
              <Word>d</Word> <Word>interfaces.</Word>
            </span>
          </div>
          <div aria-hidden="true" data-line="">
            <Word>Honest</Word> <Word serif>code.</Word>
            <code>
              {"<Switch\n  checked={"}
              <mark key={String(on)}>{String(on)}</mark>
              {"}\n/>"}
            </code>
          </div>
        </div>
        <div className={styles.heroBar}>
          <p>
            <span>Open-source React components you add with one command.</span>{" "}
            <span>The code goes into your project, so you can change anything.</span>
          </p>
          <div className={styles.actions} id={HERO_ACTIONS_ID}>
            <IntentLink className={styles.seaButton} data-label="Get started" href="/docs/get-started">
              Get started
            </IntentLink>
            <InstallCommand sea />
          </div>
        </div>
      </section>
    </div>
  )
}

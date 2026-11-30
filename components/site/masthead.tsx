import type { ReactNode } from "react"

import { Tide } from "@/components/landing/tide"
import styles from "@/components/site/site.module.css"

/** A page's title on the wave. `topic` names the page when the title is a phrase. */
export function Masthead({
  before,
  children,
  lead,
  title,
  topic,
}: {
  before?: ReactNode
  children?: ReactNode
  lead: ReactNode
  title: ReactNode
  topic?: string
}) {
  return (
    <div className={styles.masthead}>
      <Tide />
      <header className={styles.mastheadCopy}>
        {before}
        <h1>
          {topic ? <span className="sr-only">{topic}: </span> : null}
          {title}
        </h1>
        <p>{lead}</p>
        {children}
      </header>
    </div>
  )
}

import type { ReactNode } from "react"

import { Masthead } from "@/components/site/masthead"
import { SiteShell } from "@/components/site/site-shell"
import styles from "@/components/site/site.module.css"

export function PublicContentLayout({
  children,
  description,
  note,
  title,
  topic,
}: {
  children: ReactNode
  description: ReactNode
  /** One quiet line under the description. */
  note?: ReactNode
  title: string
  topic?: string
}) {
  return (
    <SiteShell>
      <main id="main-content" tabIndex={-1}>
        <Masthead lead={description} title={title} topic={topic}>
          {note ? <p className={styles.mastheadNote}>{note}</p> : null}
        </Masthead>
        <div className={styles.body}>{children}</div>
      </main>
    </SiteShell>
  )
}

/** A heading in the margin with its text beside it. */
export function ContentSection({
  children,
  id,
  title,
}: {
  children: ReactNode
  id: string
  title: string
}) {
  return (
    <section aria-labelledby={id} className={styles.row}>
      <h2 id={id}>{title}</h2>
      <div className={styles.prose}>{children}</div>
    </section>
  )
}

/** A section that opens with one sentence in two tones. */
export function FeatureSection({
  children,
  id,
  lead,
  title,
}: {
  children: ReactNode
  id: string
  lead: ReactNode
  title: string
}) {
  return (
    <section aria-labelledby={id} className={styles.feature}>
      <div className={styles.intro}>
        <h2 id={id}>{title}</h2> <p>{lead}</p>
      </div>
      {children}
    </section>
  )
}

"use client"

import { useEffect, useState } from "react"

import styles from "@/components/landing/landing.module.css"

export type ReleaseRecord = { releases: number; since: string; latest: string; updated: string }

type Measured = { seconds: string | null; parts: number }

/** Reads this very page: how fast it came, and what it is made of. */
function measure(): Measured {
  const paint = performance.getEntriesByName("first-contentful-paint")[0]
  return {
    // A page opened in a background tab paints when it is first looked at; that is not its speed.
    seconds: paint && paint.startTime < 20_000 ? (paint.startTime / 1000).toFixed(2) : null,
    parts: document.querySelectorAll("main [data-slot]").length,
  }
}

/** Claims a visitor can check: two measured in their browser, the rest linked to where they live. */
export function Proof({ record, tests }: { record: ReleaseRecord | null; tests: number }) {
  const [page, setPage] = useState<Measured | null>(null)

  useEffect(() => {
    const handle = window.setTimeout(() => setPage(measure()), 2500)
    return () => window.clearTimeout(handle)
  }, [])

  const facts = [
    {
      value: page?.seconds ? `${page.seconds}s` : null,
      label: "for this page to first appear, measured in your browser",
    },
    {
      value: page ? String(page.parts) : null,
      label: "elements on this page drawn by Honest UI components",
    },
    {
      value: String(tests),
      label: "browser tests in the repository",
      link: { label: "Read them", href: "https://github.com/honestui/honestui/tree/main/tests/e2e" },
    },
    record
      ? {
          value: String(record.releases),
          label: `releases since ${record.since}, the latest on ${record.updated}`,
          link: { label: "Changelog", href: "/docs/changelog" },
        }
      : null,
  ].filter((fact) => fact !== null)

  return (
    <dl className={styles.proof}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>
            {fact.label} {"link" in fact && fact.link ? <a href={fact.link.href}>{fact.link.label}</a> : null}
          </dt>
          <dd>{fact.value ?? <span aria-hidden="true">–</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

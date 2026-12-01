import Link from "next/link"

import { Badge } from "@/registry/default/ui/badge"

/** Plain HTML, with no Markdown renderer. */
export default function ProseElementsExample() {
  return (
    <article className="honest-prose w-full max-w-lg min-w-0">
      <h3>Export checks</h3>
      <p>
        Press <kbd>R</kbd> to run the checks again, or call <code>roundTotal</code> yourself. Read the{" "}
        <Link href="/docs/ai/markdown">Markdown guide</Link> for formatting.
      </p>
      <div className="not-prose flex flex-wrap items-center gap-[var(--hui-space-3)]">
        <Badge>Ready</Badge>
        <Badge variant="secondary">14 checks</Badge>
      </div>
      <div className="prose-scroll" tabIndex={0} role="region" aria-label="Totals by month">
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>Export total</th>
              <th>Ledger total</th>
              <th>Invoices</th>
              <th>Last checked</th>
              <th>Checked by</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>February</td>
              <td>$16,912.75</td>
              <td>$16,912.75</td>
              <td>388</td>
              <td>March 2, 2026</td>
              <td>Ana Ruiz</td>
            </tr>
            <tr>
              <td>March</td>
              <td>$18,204.11</td>
              <td>$18,204.11</td>
              <td>412</td>
              <td>April 1, 2026</td>
              <td>Omar Haddad</td>
            </tr>
          </tbody>
        </table>
      </div>
      <blockquote>
        <p>Round once, after the sum.</p>
      </blockquote>
      <p>
        <del>Round each row.</del> Round the total.
      </p>
    </article>
  )
}

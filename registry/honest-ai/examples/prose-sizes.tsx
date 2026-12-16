import type { CSSProperties } from "react"

const styles: { name: string; style: CSSProperties }[] = [
  { name: "Chat reply", style: { "--prose-size": "14px", "--prose-flow": "10px", "--prose-heading": "1.25em" } as CSSProperties },
  {
    name: "Document",
    style: {
      "--prose-size": "16px",
      "--prose-leading": "1.7",
      "--prose-flow": "18px",
      "--prose-heading": "1.5em",
    } as CSSProperties,
  },
]

/** The same HTML under two sets of variables. */
export default function ProseSizesExample() {
  return (
    <div data-hui-ai="" className="grid w-full max-w-2xl min-w-0 gap-3 sm:grid-cols-2">
      {styles.map(({ name, style }) => (
        <section key={name} aria-label={name} className="min-w-0 p-4 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
          <p className="m-0 mb-4 border-b border-[var(--hui-color-border-base-primary)] pb-3 text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] [font-weight:var(--hui-font-weight-medium)]">
            {name}
          </p>
          <div className="honest-prose" style={style}>
            <h2>Before the release</h2>
            <p>The export fix is ready. Two checks are left.</p>
            <ul>
              <li>Compare the March totals with the ledger.</li>
              <li>Tell the billing team when it ships.</li>
            </ul>
          </div>
        </section>
      ))}
    </div>
  )
}

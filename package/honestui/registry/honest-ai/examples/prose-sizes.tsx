import type { CSSProperties } from "react"

const styles: { name: string; style: CSSProperties }[] = [
  { name: "Chat reply", style: { "--prose-size": "14px", "--prose-flow": "8px" } as CSSProperties },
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
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-8)] sm:grid-cols-2">
      {styles.map(({ name, style }) => (
        <section key={name} aria-label={name} className="min-w-0">
          <p className="mt-0 mb-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]">
            {name}
          </p>
          <div className="honest-prose" style={style}>
            <h3>Before the release</h3>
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

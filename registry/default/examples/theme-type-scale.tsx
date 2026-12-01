export default function ThemeTypeScale() {
  return (
    <article className="grid w-full max-w-lg gap-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-primary)]">
      <p className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-mini)] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-mini)]">
        Billing
      </p>
      <h3 className="[font-family:var(--hui-font-title)] [font-size:var(--hui-font-size-t2)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-t2)] [line-height:var(--hui-line-height-t2)]">
        Your March invoice is ready
      </h3>
      <p className="[font-family:var(--hui-font-body)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]">
        You used 18 of 25 seats this month. Unused seats are credited to your
        next invoice.
      </p>
      <p className="text-[var(--hui-color-foreground-base-secondary)] [font-family:var(--hui-font-mono)] [font-size:var(--hui-font-size-mono-small)] [letter-spacing:var(--hui-letter-spacing-mono-small)] [line-height:var(--hui-line-height-mono-small)]">
        INV-2026-0314
      </p>
    </article>
  )
}

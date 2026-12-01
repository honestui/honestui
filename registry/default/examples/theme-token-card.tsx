export default function ThemeTokenCard() {
  return (
    <article
      className="
        w-full max-w-sm
        rounded-[var(--hui-radius-4)]
        border border-[var(--hui-color-border-base-primary)]
        bg-[var(--hui-color-background-base-secondary)]
        p-[var(--hui-space-6)]
        text-[var(--hui-color-foreground-base-primary)]
        shadow-[var(--hui-shadow-feather)]
      "
    >
      <h3 className="text-sm font-medium">Quarterly report</h3>
      <p className="mt-[var(--hui-space-2)] text-sm text-[var(--hui-color-foreground-base-secondary)]">
        Edited two minutes ago by Priya
      </p>
    </article>
  )
}

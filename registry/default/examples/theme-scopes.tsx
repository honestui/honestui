import { Button } from "@/registry/default/ui/button"
import { Progress } from "@/registry/default/ui/progress"

const scopes = [
  { label: "Light", theme: "light" },
  { label: "Dark", theme: "dark" },
  { label: "Light, orange accent", theme: "light", accent: "orange" },
  { label: "Dark, mint accent, sage gray", theme: "dark", accent: "mint", gray: "sage" },
]

export default function ThemeScopes() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {scopes.map(({ label, theme, accent, gray }) => (
        <section
          key={label}
          className="grid gap-[var(--hui-space-5)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-[var(--hui-space-5)] text-[var(--hui-color-foreground-base-primary)]"
          data-accent-color={accent}
          data-gray-color={gray}
          data-theme={theme}
        >
          <div>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-sm text-[var(--hui-color-foreground-base-secondary)]">
              18 of 25 seats used
            </p>
          </div>
          <Progress aria-label={`Seats used, ${label}`} value={72} />
          <Button variant="accent">Add seats</Button>
        </section>
      ))}
    </div>
  )
}

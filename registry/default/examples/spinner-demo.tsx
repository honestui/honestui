import { Spinner } from "@/registry/default/ui/spinner"

export default function SpinnerDemo() {
  return (
    <div className="inline-flex items-center rounded-full border bg-background px-4 py-2 shadow-[var(--hui-shadow-feather)] gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)]">
      <Spinner
        className="text-[var(--hui-accent-11)]"
        label="Loading recent activity"
      />
      <span aria-hidden="true">Loading recent activity…</span>
    </div>
  )
}

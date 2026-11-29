import { cn } from "@/lib/utils";

/** Added and removed lines. Each count shows only when there is one. */
export function Counts({
  added,
  removed,
  className,
}: {
  added: number;
  removed: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex gap-1.5 tabular-nums", className)}>
      {added > 0 && (
        <span className="text-[var(--hui-color-foreground-success-primary-hover)]">
          <span aria-hidden="true">+{added}</span>
          <span className="sr-only">{added} added</span>
        </span>
      )}
      {removed > 0 && (
        <span className="text-[var(--hui-color-foreground-danger-primary)]">
          <span aria-hidden="true">−{removed}</span>
          <span className="sr-only">{removed} removed</span>
        </span>
      )}
    </span>
  );
}

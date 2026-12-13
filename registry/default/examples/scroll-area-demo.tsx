import { ScrollArea } from "@/registry/default/ui/scroll-area"

const releases = Array.from({ length: 24 }, (_, i) => `v2.${23 - i}.0`)

export default function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-64 w-64 max-w-full rounded-xl border bg-background shadow-[var(--hui-shadow-soft)]">
      <div className="p-4">
        <h4 className="mb-3 text-sm font-semibold">Releases</h4>
        <ul className="divide-y text-sm tabular-nums">
          {releases.map((release, index) => (
            <li key={release} className="flex min-h-10 items-center justify-between gap-2">
              {release}
              {index === 0 && (
                <span className="rounded-full bg-[var(--hui-accent-3)] px-2 py-0.5 text-xs font-medium text-[var(--hui-accent-11)]">Latest</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  )
}

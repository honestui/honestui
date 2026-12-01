import { ScrollArea } from "@/registry/default/ui/scroll-area"

const releases = Array.from({ length: 24 }, (_, i) => `v2.${23 - i}.0`)

export default function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-64 w-64 rounded-md border">
      <div className="p-4">
        <h4 className="mb-3 text-sm font-medium">Releases</h4>
        <ul className="grid gap-2 text-sm text-muted-foreground tabular-nums">
          {releases.map((release) => (
            <li key={release}>{release}</li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  )
}

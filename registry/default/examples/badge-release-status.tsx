import { Badge } from "@/registry/default/ui/badge"

const releases = [
  {
    name: "Checkout redesign",
    version: "v2.4.0",
    environment: "Preview",
    status: "In review",
    variant: "info",
  },
  {
    name: "Faster search",
    version: "v2.3.2",
    environment: "Production",
    status: "Live",
    variant: "success",
  },
  {
    name: "Invoice export",
    version: "v2.3.1",
    environment: "Staging",
    status: "Failed",
    variant: "error",
  },
] as const

export default function BadgeReleaseStatus() {
  return (
    <div className="w-full max-w-md rounded-[var(--hui-radius-3)] border bg-background shadow-[var(--hui-shadow-feather)]">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3 text-xs font-medium text-muted-foreground">
        <span>Recent releases</span>
        <span className="w-20">Status</span>
      </div>
      <ul className="divide-y">
        {releases.map((release) => (
          <li key={release.version} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{release.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline" size="sm" className="font-mono">
                  {release.version}
                </Badge>
                {release.environment}
              </div>
            </div>
            <Badge variant={release.variant} appearance="plain" dot className="w-20 justify-start">
              {release.status}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  )
}

import { Badge } from "@/registry/default/ui/badge"

const releases = [
  {
    name: "Checkout redesign",
    version: "v2.4.0",
    status: "In review",
    variant: "info",
  },
  {
    name: "Faster search",
    version: "v2.3.2",
    status: "Live",
    variant: "success",
  },
  {
    name: "Invoice export",
    version: "v2.3.1",
    status: "Failed",
    variant: "error",
  },
] as const

export default function BadgeReleaseStatus() {
  return (
    <ul className="w-full max-w-md divide-y rounded-sm border-[0.5px]">
      {releases.map((release) => (
        <li
          key={release.version}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{release.name}</span>
            <Badge variant="outline" size="sm">
              {release.version}
            </Badge>
          </div>
          <Badge variant={release.variant}>{release.status}</Badge>
        </li>
      ))}
    </ul>
  )
}

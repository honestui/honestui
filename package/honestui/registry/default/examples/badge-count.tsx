import { Badge } from "@/registry/default/ui/badge"

const folders = [
  { name: "Inbox", count: 12, note: "unread", variant: "default" },
  { name: "Drafts", count: 3, note: "drafts", variant: "secondary" },
  { name: "Failed sends", count: 1, note: "failed", variant: "error" },
] as const

export default function BadgeCount() {
  return (
    <ul className="grid w-full max-w-56 gap-1 text-sm">
      {folders.map((folder) => (
        <li
          key={folder.name}
          className="flex items-center justify-between gap-4 py-1.5"
        >
          {folder.name}
          <Badge variant={folder.variant} size="sm" className="tabular-nums">
            {folder.count}
            <span className="sr-only"> {folder.note}</span>
          </Badge>
        </li>
      ))}
    </ul>
  )
}

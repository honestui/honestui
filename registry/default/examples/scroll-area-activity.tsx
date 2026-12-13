import { ScrollArea } from "@/registry/default/ui/scroll-area"

const events = [
  { title: "Build passed", detail: "main, 2 minutes ago" },
  { title: "Nora commented", detail: "Pricing page, 14 minutes ago" },
  { title: "Deploy started", detail: "Production, 22 minutes ago" },
  { title: "Review requested", detail: "Checkout redesign, 1 hour ago" },
  { title: "Branch merged", detail: "fix/invoice-total, 3 hours ago" },
  { title: "Leo joined the workspace", detail: "Yesterday" },
  { title: "Domain verified", detail: "status.acme.com, yesterday" },
]

export default function ScrollAreaActivity() {
  return (
    <div className="w-80 max-w-full overflow-hidden rounded-xl border bg-background shadow-[var(--hui-shadow-soft)]">
      <h4
        id="activity-heading"
        className="border-b px-4 py-3 text-sm font-semibold"
      >
        Activity
      </h4>
      <ScrollArea
        role="region"
        aria-labelledby="activity-heading"
        className="h-56"
      >
        <ul className="divide-y">
          {events.map((event) => (
            <li key={event.title} className="px-4 py-3 text-sm">
              <p>{event.title}</p>
              <p className="text-muted-foreground">{event.detail}</p>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  )
}

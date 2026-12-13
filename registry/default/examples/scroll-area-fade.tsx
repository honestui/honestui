import { ScrollArea } from "@/registry/default/ui/scroll-area"

const sections = [
  "You keep ownership of everything you upload.",
  "We store your files in the region you choose when you create the workspace.",
  "Workspace owners can export all data at any time from Settings.",
  "Deleted files stay in the trash for 30 days, then they are removed for good.",
  "We notify workspace owners by email within 72 hours of a security incident.",
  "You can cancel your plan at any time. It stays active until the period ends.",
]

export default function ScrollAreaFade() {
  return (
    <ScrollArea
      role="region"
      aria-label="Terms of service"
      className="h-48 w-full max-w-sm data-overflow-y-end:mask-b-from-70%"
    >
      <ol className="grid list-decimal gap-3 marker:font-semibold marker:text-[var(--hui-accent-11)] ps-5 pe-3 text-sm">
        {sections.map((section) => (
          <li key={section}>{section}</li>
        ))}
      </ol>
    </ScrollArea>
  )
}

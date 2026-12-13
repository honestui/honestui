import { Badge } from "@/registry/default/ui/badge"
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card"

export default function PreviewCardRepository() {
  return (
    <p className="m-0 text-sm text-muted-foreground">
      Blocked by{" "}
      <PreviewCard>
        <PreviewCardTrigger
          href="/docs/components/badge"
          className="rounded-sm font-semibold text-[var(--hui-accent-11)] decoration-[var(--hui-accent-7)] hover:decoration-current underline underline-offset-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
        >
          BILL-204
        </PreviewCardTrigger>
        <PreviewCardPopup className="w-72" align="start">
          <div className="grid gap-2 text-sm">
            <Badge variant="secondary" className="w-fit">
              In review
            </Badge>
            <p className="m-0 font-semibold text-foreground">Show tax on yearly invoices</p>
            <p className="m-0 text-muted-foreground">
              Assigned to Liam Chen, due Friday
            </p>
          </div>
        </PreviewCardPopup>
      </PreviewCard>
    </p>
  )
}

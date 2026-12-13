import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card"

export default function PreviewCardProfile() {
  return (
    <p className="m-0 text-sm text-muted-foreground">
      Reviewed by{" "}
      <PreviewCard>
        <PreviewCardTrigger
          href="/docs/components/avatar"
          className="rounded-sm font-semibold text-[var(--hui-accent-11)] decoration-[var(--hui-accent-7)] hover:decoration-current underline underline-offset-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
        >
          Maya Patel
        </PreviewCardTrigger>
        <PreviewCardPopup className="w-64">
          <div className="flex items-center gap-3 text-sm">
            <Avatar>
              <AvatarFallback>MP</AvatarFallback>
            </Avatar>
            <div>
              <p className="m-0 font-semibold text-foreground">Maya Patel</p>
              <p className="m-0 text-muted-foreground">Product designer, London</p>
            </div>
          </div>
        </PreviewCardPopup>
      </PreviewCard>{" "}
      on Tuesday
    </p>
  )
}

import {
  PreviewCard,
  PreviewCardArrow,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card"

const links = [
  { side: "top", name: "Billing", text: "Invoices and payment methods" },
  { side: "right", name: "Members", text: "12 people, 2 invites pending" },
  { side: "bottom", name: "Security", text: "Single sign-on is on" },
] as const

export default function PreviewCardPlacement() {
  return (
    <p className="m-0 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
      {links.map(({ side, name, text }) => (
        <PreviewCard key={side}>
          <PreviewCardTrigger
            href="/docs/components/preview-card"
            className="rounded-sm font-semibold text-[var(--hui-accent-11)] decoration-[var(--hui-accent-7)] hover:decoration-current underline underline-offset-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
          >
            {name}
          </PreviewCardTrigger>
          <PreviewCardPopup side={side} sideOffset={10}>
            <p className="m-0 text-sm">{text}</p>
            <PreviewCardArrow>
              <svg width="14" height="7" viewBox="0 0 14 7" aria-hidden="true">
                <path d="M0 0h14L7 6.5z" fill="currentColor" />
                <path
                  d="M0.5 0 7 6.5 13.5 0"
                  fill="none"
                  stroke="var(--hui-color-border-base-tertiary)"
                  strokeWidth="0.75"
                />
              </svg>
            </PreviewCardArrow>
          </PreviewCardPopup>
        </PreviewCard>
      ))}
    </p>
  )
}

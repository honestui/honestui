"use client"

import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
  PreviewCardViewport,
} from "@/registry/default/ui/preview-card"

const guides = [
  {
    href: "/docs/get-started",
    name: "Get started",
    summary: "Install the CLI and add your first component.",
  },
  {
    href: "/docs/theme/overview",
    name: "Theming",
    summary: "Change color, radius, and type with tokens.",
  },
  {
    href: "/docs/accessibility",
    name: "Accessibility",
    summary: "Keyboard support, focus, and labels, component by component.",
  },
]

type Guide = (typeof guides)[number]

export default function PreviewCardShared() {
  return (
    <PreviewCard<Guide>>
      {({ payload }) => (
        <>
          <p className="m-0 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            {guides.map((guide) => (
              <PreviewCardTrigger
                key={guide.href}
                href={guide.href}
                payload={guide}
                className="rounded-sm font-semibold text-[var(--hui-accent-11)] decoration-[var(--hui-accent-7)] hover:decoration-current underline underline-offset-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
              >
                {guide.name}
              </PreviewCardTrigger>
            ))}
          </p>
          <PreviewCardPopup className="w-64">
            <PreviewCardViewport>
              {payload ? (
                <div className="grid gap-1 text-sm">
                  <p className="m-0 font-semibold text-foreground">{payload.name}</p>
                  <p className="m-0 text-muted-foreground">{payload.summary}</p>
                </div>
              ) : null}
            </PreviewCardViewport>
          </PreviewCardPopup>
        </>
      )}
    </PreviewCard>
  )
}

import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card"

export default function PreviewCardDemo() {
  return (
    <p className="m-0 max-w-sm text-sm text-muted-foreground">
      Before you ship a form, read the{" "}
      <PreviewCard>
        <PreviewCardTrigger
          href="/docs/accessibility"
          className="rounded-sm font-semibold text-[var(--hui-accent-11)] decoration-[var(--hui-accent-7)] hover:decoration-current underline underline-offset-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
        >
          accessibility guide
        </PreviewCardTrigger>
        <PreviewCardPopup side="top" sideOffset={10} className="w-72">
          <div className="grid gap-1 text-sm">
            <p className="m-0 font-semibold text-foreground">Accessibility</p>
            <p className="m-0 text-muted-foreground">
              Keyboard support, focus, labels, and what each component handles
              for you.
            </p>
          </div>
        </PreviewCardPopup>
      </PreviewCard>{" "}
      and test every field with a keyboard.
    </p>
  )
}

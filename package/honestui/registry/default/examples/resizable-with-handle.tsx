import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/default/ui/resizable"

const versions = [
  {
    title: "Original",
    text: "You can cancel at any time. Refunds are handled case by case, so write to us first.",
  },
  {
    title: "Revised",
    text: "Cancel at any time from Billing. We refund the unused part of the month within five days.",
  },
] as const

function Version({ title, text }: (typeof versions)[number]) {
  return (
    <div className="h-full overflow-auto p-[var(--hui-space-4)]">
      <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]">
        {title}
      </p>
      <p className="mt-[var(--hui-space-3)] mb-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]">
        {text}
      </p>
    </div>
  )
}

export default function ResizableWithHandle() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-56 w-full max-w-md rounded-[var(--hui-radius-3)] bg-background shadow-[var(--hui-shadow-soft)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
    >
      <ResizablePanel defaultSize={50} minSize={25}>
        <Version {...versions[0]} />
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize comparison" />
      <ResizablePanel defaultSize={50} minSize={25}>
        <Version {...versions[1]} />
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

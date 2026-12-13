import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/default/ui/resizable"

const tickets = ["Refund not received", "Invoice address", "Export fails"]

const label =
  "m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]"

const body =
  "m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]"

export default function ResizableNested() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="h-72 w-full max-w-2xl rounded-[var(--hui-radius-3)] bg-background shadow-[var(--hui-shadow-soft)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
    >
      <ResizablePanel defaultSize={32} minSize={22} maxSize={50}>
        <div className="flex h-full flex-col overflow-auto gap-[var(--hui-space-2)] p-[var(--hui-space-3)]">
          <p className={label}>Inbox</p>
          {tickets.map((ticket) => (
            <p key={ticket} className={`wrap-anywhere ${body}`}>
              {ticket}
            </p>
          ))}
        </div>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize inbox" />
      <ResizablePanel defaultSize={68} minSize={40}>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize={60} minSize={30}>
            <div className="flex h-full flex-col overflow-auto gap-[var(--hui-space-2)] p-[var(--hui-space-3)]">
              <p className={label}>Conversation</p>
              <p className={body}>
                I cancelled on Monday and the refund hasn’t arrived yet.
              </p>
            </div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize reply" />
          <ResizablePanel defaultSize={40} minSize={25}>
            <div className="flex h-full flex-col overflow-auto gap-[var(--hui-space-2)] bg-[var(--hui-color-background-base-secondary)] p-[var(--hui-space-3)]">
              <p className={label}>Reply</p>
              <p className={body}>It left our bank this morning.</p>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

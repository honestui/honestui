import { Check, FileText, Folder } from "honestui/icons"

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/default/ui/resizable"

const files = ["app.ts", "cart.ts", "total.ts", "test.ts"]

const label =
  "flex min-h-9 items-center gap-2 border-b border-border px-2 text-xs font-semibold text-muted-foreground @sm:px-4"

export default function ResizableDemo() {
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="@container h-80 w-full max-w-2xl rounded-[var(--hui-radius-3)] bg-background shadow-[var(--hui-shadow-soft)] border-[0.5px] border-border shadow-[var(--hui-shadow-feather)]"
    >
      <ResizablePanel defaultSize={29} minSize={21} maxSize={45}>
        <div className="flex h-full flex-col bg-[var(--hui-color-background-base-secondary)]">
          <p className={label}>
            <Folder aria-hidden="true" className="hidden size-3.5 @sm:block" />
            Files
          </p>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-1 @sm:p-2">
            {files.map((file) => (
              <li
                key={file}
                aria-current={file === "total.ts" ? "true" : undefined}
                className="flex min-h-8 items-center gap-2 rounded-[var(--hui-radius-1)] px-1 text-xs wrap-anywhere text-muted-foreground aria-current:bg-[var(--hui-color-background-neutral-secondary)] aria-current:font-semibold aria-current:text-foreground @sm:px-2"
              >
                <FileText aria-hidden="true" className="hidden size-3.5 shrink-0 @sm:block" />
                {file}
              </li>
            ))}
          </ul>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize file list" />
      <ResizablePanel defaultSize={71} minSize={55}>
        <ResizablePanelGroup orientation="vertical">
          <ResizablePanel defaultSize={67} minSize={42}>
            <div className="flex h-full min-w-0 flex-col">
              <p className={label}>
                <span className="size-1.5 rounded-full bg-[var(--hui-color-viz-blue-9)]" />
                total.ts
              </p>
              <pre
                tabIndex={0}
                className="m-0 min-h-0 flex-1 overflow-auto p-3 font-mono text-xs leading-5 text-foreground outline-offset-[-2px] focus-visible:[outline:var(--hui-focus-ring)] @sm:p-4"
              >
                <span className="text-[var(--hui-color-viz-purple-11)]">const</span>{" cents = 128450\n"}
                <span className="text-[var(--hui-color-viz-purple-11)]">const</span>{" usd = new Intl.NumberFormat(\n  \"en-US\", {\n    style: \"currency\",\n    currency: \"USD\",\n  }\n)\n\nusd.format(cents / 100)"}
              </pre>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize preview" />
          <ResizablePanel defaultSize={33} minSize={26}>
            <div className="flex h-full flex-col justify-center gap-1 px-3 @sm:px-5">
              <p className="m-0 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Check aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-success-primary-hover)]" />
                Result
              </p>
              <p className="m-0 text-xl font-semibold tracking-tight tabular-nums">$1,284.50</p>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

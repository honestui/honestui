import { FileArchive, FileText, Images } from "honestui/icons"

import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"

const files = [
  { name: "Brand guidelines.pdf", size: "4.2 MB", icon: FileText, color: "text-[var(--hui-color-foreground-danger-primary)]" },
  { name: "Launch photos", size: "186 MB", icon: Images, color: "text-[var(--hui-color-foreground-accent-primary-hover)]" },
  { name: "Press kit.zip", size: "62 MB", icon: FileArchive, color: "text-[var(--hui-color-foreground-base-secondary)]" },
]

export default function FrameDemo() {
  return (
    <Frame className="w-full max-w-md">
      <FrameHeader>
        <FrameTitle>Shared files</FrameTitle>
        <FrameDescription>Anyone with the link can view these.</FrameDescription>
      </FrameHeader>
      <FramePanel className="py-1!">
        <ul className="divide-y">
          {files.map(({ name, size, icon: Icon, color }) => (
            <li key={name} className="flex items-center gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--hui-radius-2)] border bg-background shadow-[var(--hui-shadow-feather)]">
                <Icon aria-hidden="true" className={`size-4 ${color}`} />
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium [overflow-wrap:anywhere]">{name}</span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{size}</span>
            </li>
          ))}
        </ul>
      </FramePanel>
      <FrameFooter className="flex flex-row flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{files.length} items</span>
        <span>Updated Mar 4, 2026</span>
      </FrameFooter>
    </Frame>
  )
}

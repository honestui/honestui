import { Separator } from "@/registry/default/ui/separator"

export default function SeparatorVerticalStack() {
  return (
    <div className="flex h-14 items-center rounded-xl bg-background shadow-[var(--hui-shadow-feather)] border-[0.5px] p-4 text-sm">
      <span>12 files</span>
      <Separator orientation="vertical" className="mx-4" />
      <span>4.8 MB</span>
      <Separator orientation="vertical" className="mx-4" />
      <span>Synced</span>
    </div>
  )
}

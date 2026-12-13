import { Separator } from "@/registry/default/ui/separator"

export default function SeparatorDemo() {
  return (
    <div className="w-full max-w-72">
      <div className="space-y-1">
        <h4 className="text-base font-semibold tracking-tight">Acme Cloud</h4>
        <p className="text-sm text-muted-foreground">
          Hosting, storage, and analytics for small teams.
        </p>
      </div>
      <Separator className="my-4" variant="tertiary" />
      <div className="flex h-5 items-center gap-4 text-[13px] font-medium">
        <span>Blog</span>
        <Separator orientation="vertical" variant="tertiary" />
        <span>Docs</span>
        <Separator orientation="vertical" variant="tertiary" />
        <span>Status</span>
      </div>
    </div>
  )
}

import {
  Ellipsis as EllipsisIcon,
  MessageCircle as MessageCircleIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

const buttons = [
  { size: "icon-xs", variant: "ghost", shape: "default", label: "More options", icon: EllipsisIcon },
  { size: "icon-sm", variant: "ghost", shape: "default", label: "Search pages", icon: SearchIcon },
  { size: "icon", variant: "outline", shape: "default", label: "Page settings", icon: SettingsIcon },
  { size: "icon-lg", variant: "default", shape: "default", label: "Create page", icon: PlusIcon },
  { size: "icon-xl", variant: "accent", shape: "pill", label: "Open chat", icon: MessageCircleIcon },
] as const

export default function ButtonIcon() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-x-3 gap-y-5 sm:gap-x-6">
      {buttons.map(({ size, variant, shape, label, icon: Icon }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Button size={size} variant={variant} shape={shape} aria-label={label}>
            <Icon aria-hidden="true" />
          </Button>
          <span className="text-xs text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  )
}

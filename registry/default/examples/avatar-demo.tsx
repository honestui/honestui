import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"

export default function AvatarDemo() {
  return (
    <div className="flex items-center gap-3">
      <Avatar size="8">
        <AvatarImage
          src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
          alt="Sarah Chen"
        />
        <AvatarFallback>SC</AvatarFallback>
        <AvatarBadge className="bg-[var(--hui-color-background-success-emphasis)]" />
      </Avatar>
      <div className="grid gap-0.5 text-sm">
        <span className="font-semibold">Sarah Chen</span>
        <span className="text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
          Design lead · Available
        </span>
      </div>
    </div>
  )
}

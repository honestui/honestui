import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"
import { Badge } from "@/registry/default/ui/badge"

export default function AvatarProfileBadge() {
  return (
    <div className="flex max-w-full items-center gap-3">
      <Avatar size="6">
        <AvatarImage
          src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=96&h=96&dpr=2&q=80"
          alt=""
        />
        <AvatarFallback aria-hidden="true">AJ</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Alex Johnson</span>
          <Badge variant="secondary" size="sm">
            Admin
          </Badge>
        </div>
        <span className="text-sm text-muted-foreground">
          alex@northwind.example
        </span>
      </div>
    </div>
  )
}

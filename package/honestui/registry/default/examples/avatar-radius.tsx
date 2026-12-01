import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"

export default function AvatarRadiusDemo() {
  return (
    <div className="flex items-center gap-8">
      <div className="flex flex-col items-center gap-2">
        <Avatar size="8" shape="full">
          <AvatarImage
            src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
            alt="Sarah Chen"
          />
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>
        <span className="text-xs text-muted-foreground">Person</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Avatar size="8" shape="rounded" variant="solid" color="indigo">
          <AvatarFallback>N</AvatarFallback>
        </Avatar>
        <span className="text-xs text-muted-foreground">Team</span>
      </div>
    </div>
  )
}

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"

export default function AvatarDemo() {
  return (
    <Avatar size="8">
      <AvatarImage
        src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
        alt="Sarah Chen"
      />
      <AvatarFallback>SC</AvatarFallback>
    </Avatar>
  )
}

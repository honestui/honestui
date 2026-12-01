import { Building2 as BuildingIcon, User as UserIcon } from "honestui/icons"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/default/ui/avatar"

export default function AvatarFallbackDemo() {
  return (
    <ul className="flex flex-wrap items-start justify-center gap-8 text-xs text-muted-foreground">
      <li className="flex flex-col items-center gap-2">
        <Avatar size="7">
          <AvatarImage
            src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=144&h=144&dpr=2&q=80"
            alt="Sarah Chen"
          />
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>
        Photo
      </li>
      <li className="flex flex-col items-center gap-2">
        <Avatar size="7">
          <AvatarFallback>SC</AvatarFallback>
        </Avatar>
        Initials
      </li>
      <li className="flex flex-col items-center gap-2">
        <Avatar size="7">
          <AvatarFallback>
            <UserIcon aria-hidden="true" className="size-5" />
          </AvatarFallback>
        </Avatar>
        Unknown person
      </li>
      <li className="flex flex-col items-center gap-2">
        <Avatar size="7" shape="rounded">
          <AvatarFallback>
            <BuildingIcon aria-hidden="true" className="size-5" />
          </AvatarFallback>
        </Avatar>
        Company
      </li>
    </ul>
  )
}

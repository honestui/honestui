import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/registry/default/ui/avatar"

import { fixture } from "../fixture"

const pixel = "data:image/gif;base64,R0lGODlhAQABAAAAACw="

export default fixture({
  name: "avatar",
  element: "hui-avatar",
  axes: {
    variant: ["soft", "solid"],
    color: [
      "neutral",
      "indigo",
      "orange",
      "mint",
      "sky",
      "lime",
      "grass",
      "cyan",
      "iris",
      "purple",
      "pink",
      "crimson",
      "gold",
    ],
    size: ["5", "1", "2", "3", "4", "6", "7", "8", "9", "10", "11", "12", "13"],
  },
  render: ({ variant, color, size }) => (
    <Avatar variant={variant as never} color={color as never} size={size as never}>
      <AvatarFallback>AJ</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  ),
  groups: [
    {
      axes: {
        shape: { values: ["full", "rounded"], on: "avatar" },
        disabled: { values: [false, true], on: "avatar", attr: "aria-disabled" },
      },
      render: ({ shape, disabled }) => (
        <Avatar shape={shape as never} disabled={disabled as boolean}>
          <AvatarFallback>AJ</AvatarFallback>
        </Avatar>
      ),
    },
    {
      render: () => (
        <AvatarGroup>
          <Avatar>
            <AvatarImage src={pixel} alt="Alex Johnson" />
          </Avatar>
          <Avatar>
            <AvatarFallback>SC</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      ),
    },
  ],
})

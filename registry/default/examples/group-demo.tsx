import {
  Ellipsis as EllipsisIcon,
  Files as FilesIcon,
  Film as FilmIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

export default function GroupDemo() {
  return (
    <Group aria-label="Add to message">
      <GroupItem render={<Button variant="ghost" />}>
        <FilesIcon />
        Add files
      </GroupItem>
      <GroupSeparator />
      <GroupItem render={<Button variant="ghost" />}>
        <FilmIcon />
        Add video
      </GroupItem>
      <GroupSeparator />
      <GroupItem
        render={
          <Button variant="ghost" size="icon" aria-label="More options" />
        }
      >
        <EllipsisIcon />
      </GroupItem>
    </Group>
  )
}

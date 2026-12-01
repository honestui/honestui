import {
  Download as DownloadIcon,
  Share as ShareIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

export default function GroupToolbarActions() {
  return (
    <Group aria-label="File actions">
      <GroupItem
        render={<Button variant="ghost" size="icon" aria-label="Share" />}
      >
        <ShareIcon />
      </GroupItem>
      <GroupSeparator />
      <GroupItem
        render={
          <Button variant="ghost" size="icon" aria-label="Download" />
        }
      >
        <DownloadIcon />
      </GroupItem>
      <GroupSeparator />
      <GroupItem
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete"
            disabled
          />
        }
      >
        <TrashIcon />
      </GroupItem>
    </Group>
  )
}

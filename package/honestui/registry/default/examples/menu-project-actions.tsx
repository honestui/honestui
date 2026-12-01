import {
  Archive as ArchiveIcon,
  Copy as CopyIcon,
  Ellipsis as MoreHorizontalIcon,
  Pencil as PencilIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuProjectActions() {
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="secondary" size="icon" />}
        aria-label="Project actions"
      >
        <MoreHorizontalIcon />
      </MenuTrigger>
      <MenuPopup align="start">
        <MenuItem>
          <PencilIcon />
          Rename
        </MenuItem>
        <MenuItem>
          <CopyIcon />
          Duplicate
        </MenuItem>
        <MenuItem>
          <ArchiveIcon />
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">
          <TrashIcon />
          Delete project
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}

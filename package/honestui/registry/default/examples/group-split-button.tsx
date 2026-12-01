"use client"

import * as React from "react"
import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function GroupSplitButton() {
  const [status, setStatus] = React.useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <Group aria-label="Publish">
        <GroupItem
          render={
            <Button
              variant="ghost"
              onClick={() => setStatus("Published now.")}
            />
          }
        >
          Publish now
        </GroupItem>
        <GroupSeparator />
        <Menu>
          <GroupItem
            render={
              <MenuTrigger
                render={<Button variant="ghost" size="icon" />}
                aria-label="More ways to publish"
              />
            }
          >
            <ChevronDownIcon />
          </GroupItem>
          <MenuPopup align="end">
            <MenuItem onClick={() => setStatus("Scheduled for tomorrow.")}>
              Schedule for tomorrow
            </MenuItem>
            <MenuItem onClick={() => setStatus("Saved as a draft.")}>
              Save as draft
            </MenuItem>
          </MenuPopup>
        </Menu>
      </Group>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </div>
  )
}

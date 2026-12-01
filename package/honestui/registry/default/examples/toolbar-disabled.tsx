"use client"

import {
  Copy as CopyIcon,
  Redo2 as Redo2Icon,
  Undo2 as Undo2Icon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
} from "@/registry/default/ui/toolbar"

const commands = [
  { label: "Undo", icon: Undo2Icon },
  { label: "Redo", icon: Redo2Icon },
  { label: "Copy", icon: CopyIcon },
]

export default function ToolbarDisabled() {
  return (
    <div className="flex flex-wrap items-end gap-8 text-sm">
      {[false, true].map((allDisabled) => (
        <div key={String(allDisabled)} className="grid gap-2">
          <span className="text-muted-foreground">
            {allDisabled ? "Whole toolbar" : "One command"}
          </span>
          <Toolbar
            disabled={allDisabled}
            aria-label={allDisabled ? "Edit, locked" : "Edit"}
          >
            <ToolbarGroup>
              {commands.map(({ label, icon: Icon }) => (
                <ToolbarButton
                  key={label}
                  disabled={label === "Redo"}
                  render={<Button variant="ghost" size="icon" />}
                  aria-label={label}
                >
                  <Icon aria-hidden="true" />
                </ToolbarButton>
              ))}
            </ToolbarGroup>
          </Toolbar>
        </div>
      ))}
    </div>
  )
}

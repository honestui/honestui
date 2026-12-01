"use client"

import * as React from "react"
import { Rows3 as Rows3Icon, Rows4 as Rows4Icon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
} from "@/registry/default/ui/toolbar"

export default function ToolbarDensityControls() {
  const [columns, setColumns] = React.useState(["Status", "Due date"])

  return (
    <Toolbar aria-label="Table view">
      <ToggleGroup defaultValue={["comfortable"]}>
        <ToolbarButton
          render={<Toggle value="comfortable" />}
          aria-label="Comfortable rows"
        >
          <Rows3Icon aria-hidden="true" />
        </ToolbarButton>
        <ToolbarButton
          render={<Toggle value="compact" />}
          aria-label="Compact rows"
        >
          <Rows4Icon aria-hidden="true" />
        </ToolbarButton>
      </ToggleGroup>
      <ToolbarSeparator />
      <Menu>
        <ToolbarButton
          render={<MenuTrigger render={<Button variant="ghost" />} />}
        >
          Columns
        </ToolbarButton>
        <MenuPopup align="end">
          {["Status", "Due date", "Amount"].map((column) => (
            <MenuCheckboxItem
              key={column}
              checked={columns.includes(column)}
              onCheckedChange={(checked) =>
                setColumns((current) =>
                  checked
                    ? [...current, column]
                    : current.filter((item) => item !== column)
                )
              }
            >
              {column}
            </MenuCheckboxItem>
          ))}
        </MenuPopup>
      </Menu>
    </Toolbar>
  )
}

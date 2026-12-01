"use client"

import {
  Hand as HandIcon,
  MousePointer2 as MousePointer2Icon,
  PenLine as PenLineIcon,
  Trash2 as Trash2Icon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
} from "@/registry/default/ui/toolbar"
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

const tools = [
  { value: "select", label: "Select", icon: MousePointer2Icon },
  { value: "pan", label: "Pan", icon: HandIcon },
  { value: "draw", label: "Draw", icon: PenLineIcon },
]

export default function ToolbarCanvasControls() {
  return (
    <TooltipProvider>
      <Toolbar
        orientation="vertical"
        className="w-fit"
        aria-label="Canvas tools"
      >
        <ToggleGroup orientation="vertical" defaultValue={["select"]}>
          {tools.map(({ value, label, icon: Icon }) => (
            <Tooltip key={value}>
              <TooltipTrigger
                render={
                  <ToolbarButton
                    render={<Toggle value={value} />}
                    aria-label={label}
                  >
                    <Icon aria-hidden="true" />
                  </ToolbarButton>
                }
              />
              <TooltipPopup side="right">{label}</TooltipPopup>
            </Tooltip>
          ))}
        </ToggleGroup>
        <ToolbarSeparator />
        <Tooltip>
          <TooltipTrigger
            render={
              <ToolbarButton
                render={<Button variant="ghost" size="icon" />}
                aria-label="Delete"
              >
                <Trash2Icon aria-hidden="true" />
              </ToolbarButton>
            }
          />
          <TooltipPopup side="right">Delete</TooltipPopup>
        </Tooltip>
      </Toolbar>
    </TooltipProvider>
  )
}

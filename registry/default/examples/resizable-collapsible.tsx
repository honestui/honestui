"use client"

import * as React from "react"
import { PanelLeft as PanelLeftIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from "@/registry/default/ui/resizable"

const channels = ["general", "design", "releases", "support"]

export default function ResizableCollapsible() {
  const sidebar = React.useRef<ResizablePanelHandle>(null)
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <ResizablePanelGroup
      orientation="horizontal"
      autoSaveId="resizable-collapsible-example"
      className="h-72 w-full max-w-2xl rounded-[var(--hui-radius-3)] bg-background shadow-[var(--hui-shadow-soft)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
    >
      <ResizablePanel
        id="channels-sidebar"
        panelRef={sidebar}
        defaultSize={28}
        minSize={20}
        maxSize={40}
        collapsible
        collapsedSize={0}
        onCollapse={() => setCollapsed(true)}
        onExpand={() => setCollapsed(false)}
      >
        <nav aria-label="Channels" className="@container flex h-full flex-col gap-0.5 overflow-auto bg-[var(--hui-color-background-base-secondary)] p-1.5">
          {channels.map((channel) => (
            <span
              key={channel}
              aria-current={channel === "general" ? "true" : undefined}
              className="flex min-h-8 items-center gap-1.5 rounded-[var(--hui-radius-1)] px-1 text-xs wrap-anywhere text-muted-foreground aria-current:bg-[var(--hui-color-background-neutral-secondary)] aria-current:font-medium aria-current:text-foreground @min-[7rem]:px-2"
            >
              <span aria-hidden="true" className="hidden text-muted-foreground @min-[6rem]:inline">#</span>
              {channel}
            </span>
          ))}
        </nav>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize channel list" />
      <ResizablePanel defaultSize={72} minSize={40}>
        <div className="flex h-full flex-col items-start gap-3 overflow-auto p-3">
          <Button
            variant="ghost"
            size="sm"
            className="max-w-full whitespace-normal"
            aria-controls="channels-sidebar"
            aria-expanded={!collapsed}
            onClick={() => (collapsed ? sidebar.current?.expand() : sidebar.current?.collapse())}
          >
            <PanelLeftIcon aria-hidden="true" />
            {collapsed ? "Show channels" : "Hide channels"}
          </Button>
          <div className="grid gap-1 px-1">
            <p className="m-0 text-sm font-semibold">General</p>
            <p className="m-0 text-pretty text-[13px] leading-5 text-muted-foreground">
              Drag the divider or press Enter on it to toggle the channel list.
              Your layout is saved on this device.
            </p>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

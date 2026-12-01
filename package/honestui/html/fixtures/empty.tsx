import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/default/ui/empty"

import { fixture } from "../fixture"

export default fixture({
  name: "empty",
  parts: {
    "div:has(> [data-slot=empty-media])": "empty-media-stack",
    "div:has(> [data-slot=empty-media]) > [aria-hidden]:nth-child(1)": "empty-media-tile-left",
    "div:has(> [data-slot=empty-media]) > [aria-hidden]:nth-child(2)": "empty-media-tile-right",
  },
  axes: {
    variant: { values: ["default", "icon"], on: "empty-media" },
  },
  render: ({ variant }) => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant={variant as never}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
          </svg>
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create a project to start tracking work.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>Import from another tool</EmptyContent>
    </Empty>
  ),
})

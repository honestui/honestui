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
  axes: {
    variant: { values: ["default", "icon"], on: "empty-media" },
    size: { values: ["default", "sm"], on: "empty" },
  },
  render: ({ variant, size }) => (
    <Empty size={size as never}>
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

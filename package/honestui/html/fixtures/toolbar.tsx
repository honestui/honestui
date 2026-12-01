import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@/registry/default/ui/toolbar"

import { fixture } from "../fixture"

export default fixture({
  name: "toolbar",
  element: "hui-toolbar",
  axes: {
    orientation: { values: ["horizontal", "vertical"], modifier: false },
  },
  render: ({ orientation }) => (
    <Toolbar orientation={orientation as never} aria-label="Document">
      <ToolbarGroup aria-label="History">
        <ToolbarButton>Undo</ToolbarButton>
        <ToolbarButton disabled>Redo</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton>Bold</ToolbarButton>
      <ToolbarInput aria-label="Font size" defaultValue="14" />
      <ToolbarSeparator />
      <ToolbarLink href="#history">Version history</ToolbarLink>
    </Toolbar>
  ),
})

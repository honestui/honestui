import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/default/ui/resizable"

import { fixture } from "../fixture"

export default fixture({
  name: "resizable",
  element: "hui-resizable-panel-group",
  axes: {
    orientation: ["horizontal", "vertical"],
  },
  render: ({ orientation }) => (
    <ResizablePanelGroup orientation={orientation as never}>
      <ResizablePanel defaultSize={25}>Sidebar</ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50}>Editor</ResizablePanel>
      <ResizableHandle disabled />
      <ResizablePanel defaultSize={25}>Preview</ResizablePanel>
    </ResizablePanelGroup>
  ),
})

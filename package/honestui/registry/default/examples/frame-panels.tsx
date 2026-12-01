import { Button } from "@/registry/default/ui/button"
import {
  Frame,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"
import { Switch } from "@/registry/default/ui/switch"

export default function FramePanels() {
  return (
    <Frame className="w-full max-w-md gap-1">
      <FrameHeader>
        <FrameTitle>Sharing</FrameTitle>
      </FrameHeader>
      <FramePanel className="flex items-center justify-between gap-4">
        <div>
          <p id="frame-panels-link" className="text-sm font-medium">
            Public link
          </p>
          <p className="text-sm text-muted-foreground">
            Anyone with the link can view.
          </p>
        </div>
        <Switch defaultChecked aria-labelledby="frame-panels-link" />
      </FramePanel>
      <FramePanel className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">People</p>
          <p className="text-sm text-muted-foreground">
            3 people can edit.
          </p>
        </div>
        <Button variant="secondary" size="sm">
          Manage
        </Button>
      </FramePanel>
    </Frame>
  )
}

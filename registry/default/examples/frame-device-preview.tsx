import { Button } from "@/registry/default/ui/button"
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"

export default function FrameDevicePreview() {
  return (
    <Frame className="w-full max-w-xs">
      <FrameHeader>
        <FrameTitle>Mobile preview</FrameTitle>
        <FrameDescription>390 px wide</FrameDescription>
      </FrameHeader>
      <FramePanel>
        <div className="mx-auto grid w-40 gap-3 rounded-xl border-[0.5px] border-border bg-background p-4">
          <div className="h-16 rounded-md bg-muted" />
          <p className="text-sm font-medium">Your order is on its way</p>
          <p className="text-xs text-muted-foreground">Arrives Thursday</p>
          <Button size="sm" className="w-full">
            Track order
          </Button>
        </div>
      </FramePanel>
    </Frame>
  )
}

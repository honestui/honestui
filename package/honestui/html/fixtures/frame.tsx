import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/default/ui/frame"

import { fixture } from "../fixture"

export default fixture({
  name: "frame",
  render: () => (
    <Frame>
      <FrameHeader>
        <FrameTitle>Usage</FrameTitle>
        <FrameDescription>Requests in the last 30 days.</FrameDescription>
      </FrameHeader>
      <FramePanel>48,210 requests</FramePanel>
      <FrameFooter>Resets on March 1.</FrameFooter>
    </Frame>
  ),
})

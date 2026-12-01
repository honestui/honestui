import {
  Progress,
  ProgressCircularTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/default/ui/progress"

import { fixture } from "../fixture"

export default fixture({
  name: "progress",
  element: "hui-progress",
  axes: {
    // ProgressValue reads `data-variant` from the root, so the attribute selects the variant.
    variant: { values: ["linear", "circular"], on: "progress", attr: "data-variant", modifier: false },
  },
  render: ({ variant }) => (
    <Progress variant={variant as never} value={64}>
      <ProgressLabel>Uploading files</ProgressLabel>
      {variant === "circular" ? (
        <ProgressCircularTrack />
      ) : (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
      <ProgressValue />
    </Progress>
  ),
})

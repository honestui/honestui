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
    size: { values: ["default", "sm", "lg"], on: "progress", attr: "data-size", modifier: false },
    tone: { values: ["accent", "neutral", "success", "warning", "danger"], on: "progress", attr: "data-tone", modifier: false },
  },
  render: ({ variant, size, tone }) => (
    <Progress variant={variant as never} size={size as never} tone={tone as never} value={64}>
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

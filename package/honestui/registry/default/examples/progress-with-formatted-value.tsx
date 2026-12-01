"use client"

import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/default/ui/progress"

export default function ProgressWithFormattedValueDemo() {
  return (
    <Progress
      className="w-full max-w-64"
      value={318}
      max={512}
      getAriaValueText={(_formatted, value) => `${value} of 512 MB uploaded`}
    >
      <div className="flex items-center justify-between gap-2">
        <ProgressLabel>Uploading video</ProgressLabel>
        <ProgressValue>{(_formatted, value) => `${value} of 512 MB`}</ProgressValue>
      </div>
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </Progress>
  )
}

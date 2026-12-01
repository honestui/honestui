import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/registry/default/ui/progress"

export default function ProgressIndeterminate() {
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-center gap-8">
      <Progress value={null} className="min-w-48 flex-1">
        <ProgressLabel>Preparing export</ProgressLabel>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <Progress
        aria-label="Connecting to your mailbox"
        value={null}
        variant="circular"
        className="w-auto"
      />
    </div>
  )
}

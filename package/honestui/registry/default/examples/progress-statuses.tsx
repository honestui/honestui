import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/registry/default/ui/progress"

const uploads = [
  { name: "Product tour.mp4", status: "Uploading, 64%", value: 64, tone: "accent" },
  { name: "Contract.pdf", status: "Uploaded", value: 100, tone: "success" },
  { name: "Raw footage.mov", status: "Failed at 38%", value: 38, tone: "danger" },
] as const

export default function ProgressStatuses() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      {uploads.map(({ name, status, value, tone }) => (
        <Progress key={name} value={value} size="sm" tone={tone} aria-valuetext={status}>
          <div className="flex items-center justify-between gap-3 text-xs">
            <ProgressLabel className="truncate">{name}</ProgressLabel>
            <span className="shrink-0 text-muted-foreground">{status}</span>
          </div>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      ))}
    </div>
  )
}

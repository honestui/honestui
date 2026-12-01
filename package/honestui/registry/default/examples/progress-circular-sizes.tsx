import {
  Progress,
  ProgressCircularTrack,
  ProgressValue,
} from "@/registry/default/ui/progress"

const sizes = [
  {
    label: "48 px",
    trackClassName:
      "[--hui-progress-size:var(--hui-space-11)] [--hui-progress-track-size:var(--hui-space-1)]",
    valueClassName: "[font-size:var(--hui-font-size-mini)]",
  },
  { label: "72 px", trackClassName: "", valueClassName: "" },
  {
    label: "120 px",
    trackClassName:
      "[--hui-progress-size:var(--hui-space-17)] [--hui-progress-track-size:var(--hui-space-3)]",
    valueClassName: "[font-size:var(--hui-font-size-regular)]",
  },
] as const

export default function ProgressCircularSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      {sizes.map(({ label, trackClassName, valueClassName }) => (
        <Progress
          key={label}
          aria-label={`Exporting report, ${label}`}
          className="w-auto"
          value={60}
          variant="circular"
        >
          <ProgressCircularTrack className={trackClassName} />
          <ProgressValue className={valueClassName} />
        </Progress>
      ))}
    </div>
  )
}

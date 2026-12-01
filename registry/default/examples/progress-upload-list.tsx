import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/registry/default/ui/progress"

const files = [
  { name: "brand-video.mp4", value: 62, status: "62%" },
  { name: "price-list.csv", value: null, status: "Waiting" },
  { name: "team-photo.jpg", value: 100, status: "Uploaded" },
] as const

export default function ProgressUploadList() {
  return (
    <ul className="m-0 grid w-full max-w-sm list-none gap-5 p-0">
      {files.map(({ name, value, status }) => (
        <li key={name}>
          <Progress value={value}>
            <div className="flex items-center justify-between gap-4 text-xs">
              <ProgressLabel className="truncate">{name}</ProgressLabel>
              <span className="shrink-0 text-muted-foreground tabular-nums">{status}</span>
            </div>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </li>
      ))}
    </ul>
  )
}

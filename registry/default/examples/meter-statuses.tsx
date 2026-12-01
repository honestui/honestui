import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
} from "@/registry/default/ui/meter"

const readings = [
  {
    name: "CPU",
    status: "Normal, 38%",
    value: 38,
    color: "bg-[var(--hui-color-background-success-emphasis)]",
  },
  {
    name: "Memory",
    status: "High, 79%",
    value: 79,
    color: "bg-[var(--hui-color-background-attention-emphasis)]",
  },
  {
    name: "Disk",
    status: "Critical, 96%",
    value: 96,
    color: "bg-[var(--hui-color-background-danger-emphasis)]",
  },
] as const

export default function MeterStatuses() {
  return (
    <div className="grid w-full max-w-xs gap-5">
      {readings.map(({ name, status, value, color }) => (
        <Meter key={name} value={value} aria-valuetext={status}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <MeterLabel>{name}</MeterLabel>
            <span>{status}</span>
          </div>
          <MeterTrack>
            <MeterIndicator className={color} />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
}

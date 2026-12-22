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
    tone: "success",
  },
  {
    name: "Memory",
    status: "High, 79%",
    value: 79,
    tone: "warning",
  },
  {
    name: "Disk",
    status: "Critical, 96%",
    value: 96,
    tone: "danger",
  },
] as const

export default function MeterStatuses() {
  return (
    <div className="grid w-full max-w-xs gap-5">
      {readings.map(({ name, status, value, tone }) => (
        <Meter key={name} value={value} tone={tone} aria-valuetext={status}>
          <div className="flex items-center justify-between gap-2 text-xs">
            <MeterLabel>{name}</MeterLabel>
            <span>{status}</span>
          </div>
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      ))}
    </div>
  )
}

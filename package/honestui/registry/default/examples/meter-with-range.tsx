import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/registry/default/ui/meter"

export default function MeterWithRangeDemo() {
  return (
    <Meter
      className="w-full max-w-64"
      value={22}
      min={16}
      max={30}
      locale="en-US"
      format={{ style: "unit", unit: "celsius" }}
    >
      <div className="flex items-center justify-between gap-2">
        <MeterLabel>Server room</MeterLabel>
        <MeterValue />
      </div>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>16°C</span>
        <span>30°C</span>
      </div>
    </Meter>
  )
}
